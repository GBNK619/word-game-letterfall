// render.js: every pixel LETTERFALL draws, on one 1280x720 canvas.
// The cover screenshot is the title screen, so the title, the one-sentence
// twist and the controls are drawn big enough to read at 768x480.

import { letterValue } from "./letters.js";
import { frenzyActive, frenzySecondsLeft } from "./score.js";

export const W = 1280;
export const H = 720;
export const COLS = 7;
export const ROWS = 8;
export const TILE = 62;
export const GAP = 6;
export const BOARD_X = 36;
export const BOARD_Y = 88;
export const PANEL_X = 560;
export const PANEL_W = 684;

const TILE_COLORS = {
  1: "#2dd4bf", 2: "#38bdf8", 3: "#a78bfa", 4: "#f472b6", 5: "#fbbf24",
  8: "#fb923c", 10: "#f87171",
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function tileColor(tile) {
  return TILE_COLORS[letterValue(tile.letter)] ?? "#2dd4bf";
}

function drawTile(ctx, tile, now) {
  const x = BOARD_X + tile.col * (TILE + GAP);
  const y = BOARD_Y + tile.y * (TILE + GAP);
  const pulse = tile.charged ? 0.65 + 0.35 * Math.sin(now / 180) : 0;
  ctx.save();
  if (tile.charged) {
    ctx.shadowColor = "#fbbf24";
    ctx.shadowBlur = 18 + 10 * pulse;
  }
  roundRect(ctx, x, y, TILE, TILE, 10);
  ctx.fillStyle = tileColor(tile);
  ctx.fill();
  ctx.restore();
  if (tile.charged) {
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 3;
    roundRect(ctx, x + 2, y + 2, TILE - 4, TILE - 4, 8);
    ctx.stroke();
  }
  ctx.fillStyle = "#0d1026";
  ctx.font = "bold 34px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(tile.letter, x + TILE / 2, y + TILE / 2 + 1);
  ctx.font = "bold 13px Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(String(letterValue(tile.letter)), x + TILE - 7, y + TILE - 8);
  if (tile.charged) {
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 12px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("x2", x + 7, y + 16);
  }
}

function drawBoard(ctx, state, now) {
  ctx.fillStyle = "#161a38";
  roundRect(ctx, BOARD_X - 12, BOARD_Y - 12, COLS * (TILE + GAP) - GAP + 24, ROWS * (TILE + GAP) - GAP + 24, 14);
  ctx.fill();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tile = state.board[r][c];
      if (tile) drawTile(ctx, tile, now);
    }
  }
  // Ghost of the typed word: highlight tiles the player still needs.
  if (state.typed && state.state === "playing") {
    const need = {};
    for (const ch of state.typed) need[ch] = (need[ch] ?? 0) + 1;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = state.board[r][c];
        if (tile && need[tile.letter] > 0) {
          need[tile.letter]--;
          const x = BOARD_X + c * (TILE + GAP);
          const y = BOARD_Y + r * (TILE + GAP);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          roundRect(ctx, x - 2, y - 2, TILE + 4, TILE + 4, 11);
          ctx.stroke();
        }
      }
    }
  }
}

function drawHeader(ctx, state) {
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 34px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("LETTERFALL", 36, 44);
  ctx.font = "bold 20px Arial, sans-serif";
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("gravity words", 250, 46);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 40px Arial, sans-serif";
  ctx.fillText(String(state.score.points), 640, 44);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 16px Arial, sans-serif";
  ctx.fillText("SCORE", 640, 68);
  ctx.textAlign = "right";
  ctx.fillStyle = state.timeLeft <= 10 ? "#f87171" : "#f8fafc";
  ctx.font = "bold 40px Arial, sans-serif";
  const t = Math.max(0, Math.ceil(state.timeLeft));
  ctx.fillText("0:" + String(t).padStart(2, "0"), 1244, 44);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 16px Arial, sans-serif";
  ctx.fillText("TIME", 1244, 68);
}

function drawPanel(ctx, state, now) {
  const x = PANEL_X;
  let y = 96;
  // Typed word, huge.
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 16px Arial, sans-serif";
  ctx.fillText("TYPE A WORD, THEN PRESS ENTER", x, y);
  y += 52;
  ctx.fillStyle = "#0f1330";
  roundRect(ctx, x, y - 40, PANEL_W, 64, 12);
  ctx.fill();
  ctx.strokeStyle = state.typed ? "#2dd4bf" : "#334155";
  ctx.lineWidth = 2;
  roundRect(ctx, x, y - 40, PANEL_W, 64, 12);
  ctx.stroke();
  ctx.fillStyle = state.typed ? "#f8fafc" : "#475569";
  ctx.font = "bold 44px Arial, sans-serif";
  ctx.fillText(state.typed || "type here...", x + 18, y + 8);
  y += 56;
  // Stats row.
  const stats = [
    ["BEST WORD", state.score.bestWord || "—"],
    ["COMBO", "x" + Math.max(1, state.score.combo)],
    ["WORDS", String(state.score.wordsCleared)],
  ];
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.fillStyle = "#94a3b8";
  let sx = x;
  for (const [label] of stats) {
    ctx.fillText(label, sx, y);
    sx += 228;
  }
  y += 30;
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.fillStyle = "#f8fafc";
  sx = x;
  for (const [, value] of stats) {
    ctx.fillText(value, sx, y);
    sx += 228;
  }
  y += 46;
  // Frenzy bar.
  if (frenzyActive(state.score, now)) {
    ctx.fillStyle = "#f97316";
    roundRect(ctx, x, y - 24, PANEL_W, 40, 10);
    ctx.fill();
    ctx.fillStyle = "#fff7ed";
    ctx.font = "bold 22px Arial, sans-serif";
    ctx.fillText("FRENZY x2  —  " + frenzySecondsLeft(state.score, now) + "s left", x + 16, y + 4);
    y += 52;
  }
  // Message banner.
  if (state.message && now < state.messageUntil) {
    ctx.fillStyle = state.messageGood ? "#166534" : "#991b1b";
    roundRect(ctx, x, y - 24, PANEL_W, 40, 10);
    ctx.fill();
    ctx.fillStyle = "#f0fdf4";
    ctx.font = "bold 22px Arial, sans-serif";
    ctx.fillText(state.message, x + 16, y + 4);
    y += 52;
  }
  // How to play box.
  ctx.fillStyle = "#161a38";
  roundRect(ctx, x, y - 8, PANEL_W, 280, 12);
  ctx.fill();
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 20px Arial, sans-serif";
  ctx.fillText("HOW TO PLAY", x + 18, y + 22);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "19px Arial, sans-serif";
  const lines = [
    "Letters rain down the board. Type a real word",
    "with the letters on screen, then press ENTER.",
    "",
    "THE TWIST: cleared letters rain down and re-form.",
    "Rows that spell a word clear themselves as a",
    "CASCADE bonus. Glowing tiles fell far: they pay x2.",
    "",
    "Clear a 6+ letter word to light FRENZY: double",
    "points for 10 seconds. 60 seconds. Go.",
  ];
  let ly = y + 52;
  for (const line of lines) {
    ctx.fillText(line, x + 18, ly);
    ly += 25;
  }
  // Footer hint.
  ctx.fillStyle = "#64748b";
  ctx.font = "16px Arial, sans-serif";
  ctx.fillText("Backspace fixes a typo  ·  Esc starts over", x, 700);
}

function overlay(ctx, alpha) {
  ctx.fillStyle = "rgba(6, 8, 24, " + alpha + ")";
  ctx.fillRect(0, 0, W, H);
}

function drawTitle(ctx, state) {
  overlay(ctx, 0.72);
  // Solid panel so no game text bleeds through the title at thumbnail size.
  ctx.fillStyle = "#10142e";
  roundRect(ctx, 170, 110, 940, 480, 18);
  ctx.fill();
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 2;
  roundRect(ctx, 170, 110, 940, 480, 18);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#2dd4bf";
  ctx.font = "bold 92px Arial, sans-serif";
  ctx.fillText("LETTERFALL", W / 2, 200);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.fillText("GRAVITY WORDS", W / 2, 242);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "28px Arial, sans-serif";
  ctx.fillText("Letters rain down. Type words to clear them,", W / 2, 308);
  ctx.fillText("and the letters above rain down and re-form.", W / 2, 344);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "22px Arial, sans-serif";
  ctx.fillText("Type a word  ·  ENTER clears it  ·  Backspace fixes typos", W / 2, 408);
  ctx.fillText("Glowing tiles pay double  ·  6+ letters lights FRENZY  ·  60 seconds", W / 2, 440);
  const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 300);
  ctx.fillStyle = "rgba(45, 212, 191, " + pulse.toFixed(2) + ")";
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.fillText("PRESS ENTER OR CLICK TO PLAY", W / 2, 516);
  ctx.fillStyle = "#64748b";
  ctx.font = "18px Arial, sans-serif";
  ctx.fillText("A word game people want to play  ·  no install, no network", W / 2, 562);
}

function drawGameOver(ctx, state) {
  overlay(ctx, 0.78);
  // Solid panel so no game text bleeds through the results.
  ctx.fillStyle = "#10142e";
  roundRect(ctx, 240, 110, 800, 490, 18);
  ctx.fill();
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 2;
  roundRect(ctx, 240, 110, 800, 490, 18);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 72px Arial, sans-serif";
  ctx.fillText("TIME UP!", W / 2, 190);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.fillText("FINAL SCORE", W / 2, 250);
  ctx.fillStyle = "#2dd4bf";
  ctx.font = "bold 96px Arial, sans-serif";
  ctx.fillText(String(state.score.points), W / 2, 350);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "26px Arial, sans-serif";
  ctx.fillText("Best word: " + (state.score.bestWord || "—") + "  ·  Words cleared: " + state.score.wordsCleared, W / 2, 420);
  ctx.fillText("Cascades: " + state.score.cascades + "  ·  Best combo: x" + Math.max(1, state.score.combo), W / 2, 458);
  const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 300);
  ctx.fillStyle = "rgba(45, 212, 191, " + pulse.toFixed(2) + ")";
  ctx.font = "bold 28px Arial, sans-serif";
  ctx.fillText("CLICK OR PRESS ENTER TO PLAY AGAIN", W / 2, 540);
}

/** Draw the whole game for the current state. */
export function render(ctx, state, now) {
  ctx.fillStyle = "#0d1026";
  ctx.fillRect(0, 0, W, H);
  drawHeader(ctx, state);
  drawBoard(ctx, state, now);
  drawPanel(ctx, state, now);
  if (state.state === "title") drawTitle(ctx, state);
  if (state.state === "over") drawGameOver(ctx, state);
}
