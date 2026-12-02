// gravity.js: clearing words, dropping tiles, and the cascade that makes
// LETTERFALL different. When a word clears, the tiles above it rain down.
// A tile that drops two or more rows lands charged: it glows and pays double.
// After the drop, any row that now spells a dictionary word clears itself as
// a CASCADE bonus, up to two chained cascades per player word.

import { findRowWord } from "./words.js";
import { letterValue } from "./letters.js";

/**
 * Remove the given cells from the board, then let every tile above fall to
 * fill the gaps. Returns the list of tiles that dropped 2+ rows (charged).
 * The board is a rows x cols grid of tile objects or null.
 */
export function clearCellsAndDrop(board, cols, rows, cells) {
  for (const { col, row } of cells) board[row][col] = null;
  const charged = [];
  for (let c = 0; c < cols; c++) {
    let write = rows - 1;
    for (let r = rows - 1; r >= 0; r--) {
      const tile = board[r][c];
      if (!tile) continue;
      const drop = write - r;
      if (drop > 0) {
        board[write][c] = tile;
        board[r][c] = null;
        tile.row = write;
        tile.targetRow = write;
        if (drop >= 2 && !tile.charged) {
          tile.charged = true;
          charged.push(tile);
        }
      }
      write--;
    }
  }
  return charged;
}

/** Score a cleared word: letter values, plus length bonus, times multiplier. */
export function wordScore(word, cells, multiplier) {
  let base = 0;
  for (const tile of cells) {
    base += letterValue(tile.letter) * (tile.charged ? 2 : 1);
  }
  const lengthBonus = word.length >= 6 ? 40 : word.length >= 5 ? 20 : word.length >= 4 ? 10 : 0;
  return (base * word.length + lengthBonus) * multiplier;
}

/**
 * After a player clear, scan for rows that now spell a word and clear them as
 * cascades. Runs at most twice so one clear cannot chain forever. Returns an
 * array of {word, cells, points} cascade results (points before multiplier).
 */
export function runCascades(board, cols, rows) {
  const results = [];
  for (let round = 0; round < 2; round++) {
    const found = findRowWord(board, cols, rows);
    if (!found) break;
    const cells = found.cells.map(({ col, row }) => board[row][col]).filter(Boolean);
    const points = cells.reduce((sum, t) => sum + letterValue(t.letter), 0) * found.word.length + 50;
    clearCellsAndDrop(board, cols, rows, found.cells);
    results.push({ word: found.word, cells: found.cells, points });
  }
  return results;
}
