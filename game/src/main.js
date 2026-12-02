// main.js: the LETTERFALL game loop, state machine, and shot modes.
// States: title, playing, over. Letters rain in, the player types words,
// words clear, gravity drops the rest, and rows that re-form into words
// cascade away on their own. Shot modes (?shot=start|play|end) freeze a
// deterministic scene for screenshots.

import { drawLetter, makeTile } from "./letters.js";
import { isValidWord } from "./words.js";
import { clearCellsAndDrop, runCascades, wordScore } from "./gravity.js";
import {
  addCascade, addMiss, addWord, currentMultiplier, makeScore,
} from "./score.js";
import { render, COLS, ROWS } from "./render.js";
import { attachInput } from "./input.js";

const ROUND_SECONDS = 60;
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot") || "";

/** Deterministic random for shot scenes; Math.random for live play. */
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const state = {
  state: "title",
  board: [],
  typed: "",
  score: makeScore(),
  timeLeft: ROUND_SECONDS,
  elapsed: 0,
  message: "",
  messageUntil: 0,
  messageGood: true,
  spawnIn: 0,
  lastTick: performance.now(),
};

function emptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function lowestEmptyRow(col) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (!state.board[r][col]) return r;
  }
  return -1;
}

function spawnLetter(random) {
  const open = [];
  for (let c = 0; c < COLS; c++) {
    if (lowestEmptyRow(c) >= 0) open.push(c);
  }
  if (open.length === 0) return;
  const col = open[Math.floor(random() * open.length)];
  const row = lowestEmptyRow(col);
  const tile = makeTile(drawLetter(random), col, row);
  tile.y = -1;
  state.board[row][col] = tile;
}

/** Fill the lower rows with letters for a lively backdrop or a shot scene. */
function fillDemoBoard(random, rowsToFill, fixedLetters) {
  state.board = emptyBoard();
  const letters = fixedLetters || [];
  let fi = 0;
  for (let r = ROWS - rowsToFill; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const letter = fi < letters.length ? letters[fi++] : drawLetter(random);
      const tile = makeTile(letter, c, r);
      tile.y = r;
      state.board[r][c] = tile;
    }
  }
}

function setMessage(text, good, seconds = 2.2) {
  state.message = text;
  state.messageGood = good;
  state.messageUntil = performance.now() + seconds * 1000;
}

function boardLetterCounts() {
  const counts = {};
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tile = state.board[r][c];
      if (tile) counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
    }
  }
  return counts;
}

function submitWord() {
  const word = state.typed;
  state.typed = "";
  if (word.length < 3) {
    setMessage("Too short: words need 3+ letters", false);
    return;
  }
  if (!isValidWord(word)) {
    addMiss(state.score);
    setMessage("Not a word: " + word, false);
    return;
  }
  const counts = boardLetterCounts();
  const need = {};
  for (const ch of word) need[ch] = (need[ch] ?? 0) + 1;
  for (const ch of word) {
    if ((counts[ch] ?? 0) < need[ch]) {
      addMiss(state.score);
      setMessage("Those letters are not on the board", false);
      return;
    }
  }
  // Pick the lowest tile of each needed letter.
  const cells = [];
  const tiles = [];
  for (const ch of word) {
    let best = null;
    for (let r = ROWS - 1; r >= 0; r--) {
      for (let c = 0; c < COLS; c++) {
        const tile = state.board[r][c];
        if (tile && tile.letter === ch && !cells.some((cell) => cell.col === c && cell.row === r)) {
          best = { tile, col: c, row: r };
        }
      }
      if (best) break;
    }
    if (best) {
      cells.push({ col: best.col, row: best.row });
      tiles.push(best.tile);
    }
  }
  const now = performance.now();
  const points = wordScore(word, tiles, currentMultiplier(state.score, now));
  clearCellsAndDrop(state.board, COLS, ROWS, cells);
  addWord(state.score, word, points, now);
  let text = word + "  +" + points;
  const cascades = runCascades(state.board, COLS, ROWS);
  for (const cascade of cascades) {
    const bonus = addCascade(state.score, cascade.points, performance.now());
    text += "  ·  CASCADE " + cascade.word + " +" + bonus;
  }
  setMessage(text, true, cascades.length > 0 ? 3 : 2.2);
}

function startRound() {
  state.board = emptyBoard();
  state.typed = "";
  state.score = makeScore();
  state.timeLeft = ROUND_SECONDS;
  state.elapsed = 0;
  state.spawnIn = 400;
  state.message = "";
  state.state = "playing";
}

function endRound() {
  state.state = "over";
  state.typed = "";
}

// ---- shot scenes: deterministic, for screenshots only ----
function setupShot() {
  const random = mulberry32(20261203);
  if (SHOT === "play") {
    fillDemoBoard(random, 5, ["P", "L", "A", "N", "E", "T", "G", "R", "A", "V", "I", "T", "Y"]);
    state.state = "playing";
    state.score.points = 1240;
    state.score.combo = 3;
    state.score.bestWord = "GRAVITY";
    state.score.bestWordPoints = 320;
    state.score.wordsCleared = 9;
    state.score.frenzyUntil = performance.now() + 6000;
    state.timeLeft = 32;
    state.typed = "PLANET";
    setMessage("CASCADE! GRAVITY +180", true, 3600);
    return;
  }
  if (SHOT === "end") {
    fillDemoBoard(random, 4);
    state.state = "over";
    state.score.points = 2480;
    state.score.bestWord = "GRAVITY";
    state.score.bestWordPoints = 320;
    state.score.wordsCleared = 14;
    state.score.cascades = 3;
    state.score.combo = 4;
    state.timeLeft = 0;
    return;
  }
  // title (and default): a lively board behind the title screen.
  fillDemoBoard(random, 5);
  state.state = "title";
}

function tick(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  // Ease falling tiles toward their settled rows.
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tile = state.board[r][c];
      if (!tile) continue;
      tile.y += (tile.row - tile.y) * Math.min(1, dt * 14);
      if (Math.abs(tile.row - tile.y) < 0.01) tile.y = tile.row;
    }
  }
  if (state.state === "playing" && !SHOT) {
    state.elapsed += dt;
    state.timeLeft = Math.max(0, ROUND_SECONDS - state.elapsed);
    state.spawnIn -= dt * 1000;
    if (state.spawnIn <= 0) {
      spawnLetter(Math.random);
      state.spawnIn = Math.max(450, 750 - state.elapsed * 6);
    }
    if (state.timeLeft <= 0) endRound();
  }
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  render(ctx, state, now);
  requestAnimationFrame(tick);
}

function boot() {
  const canvas = document.getElementById("game");
  canvas.width = 1280;
  canvas.height = 720;
  setupShot();
  attachInput({
    onLetter: (ch) => {
      if (state.state !== "playing" || SHOT) return;
      if (state.typed.length < 12) state.typed += ch;
    },
    onBackspace: () => {
      if (state.state === "playing" && !SHOT) state.typed = state.typed.slice(0, -1);
    },
    onEnter: () => {
      if (state.state === "title" || state.state === "over") {
        if (!SHOT) startRound();
        return;
      }
      if (state.state === "playing" && !SHOT) submitWord();
    },
    onEscape: () => {
      if (!SHOT) startRound();
    },
    onClick: () => {
      if (state.state === "title" || state.state === "over") {
        if (!SHOT) startRound();
      }
    },
  });
  requestAnimationFrame(tick);
}

document.addEventListener("DOMContentLoaded", boot);
