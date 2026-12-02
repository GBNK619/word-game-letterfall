// letters.js: letter values and the falling-tile supply.
// Tiles fall from the top of a column and stack. Common letters are cheap,
// rare letters pay more, so hunting for Q, Z, J and X is worth the risk.

export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2, B: 3, C: 3, M: 3, P: 3, F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5, J: 8, X: 8, Q: 10, Z: 10,
};

// Weighted bag: common letters show up more often, so the board usually holds
// letters a real word can use. Each entry is a letter repeated by its weight.
const BAG = (
  "EEEEEEEEAAAAIIIIOOOOUUUULLLLNNNSSSSTTTRRRDDDGGGBBBCCCMMMPPPFFFHHHVVVWWWYYYKKJJXXQQZZ"
).split("");

export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 1;
}

/** Draw one letter from the weighted bag using the given random function. */
export function drawLetter(random) {
  return BAG[Math.floor(random() * BAG.length)];
}

/**
 * A tile on the board. `y` is the animated pixel offset while a tile falls;
 * `targetRow` is the row it settles in. `charged` tiles glow and pay double:
 * they earned it by dropping two or more rows in a gravity cascade.
 */
export function makeTile(letter, col, row) {
  return { letter, col, row, y: row, targetRow: row, charged: false, born: Date.now() };
}
