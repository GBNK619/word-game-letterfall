// input.js: keyboard and mouse for LETTERFALL.
// Typing builds the word, Enter submits it, Backspace fixes a typo,
// Escape starts a fresh round. Clicks start the game and play again.

/** Wire the canvas and window to the game's callbacks. */
export function attachInput(handlers) {
  window.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      handlers.onEnter();
      return;
    }
    if (event.key === "Backspace") {
      handlers.onBackspace();
      event.preventDefault();
      return;
    }
    if (event.key === "Escape") {
      handlers.onEscape();
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key)) {
      handlers.onLetter(event.key.toUpperCase());
    }
  });
  window.addEventListener("mousedown", () => handlers.onClick());
}
