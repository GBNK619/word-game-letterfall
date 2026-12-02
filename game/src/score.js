// score.js: points, combos, best word, and Frenzy.
// Every clear in a row without a miss raises the combo. A 6+ letter word
// lights Frenzy for 10 seconds: everything pays double while it burns.

export function makeScore() {
  return {
    points: 0,
    combo: 0,
    bestWord: "",
    bestWordPoints: 0,
    wordsCleared: 0,
    frenzyUntil: 0,
    cascades: 0,
  };
}

/** True while Frenzy is lit (now is a millisecond timestamp). */
export function frenzyActive(score, now) {
  return now < score.frenzyUntil;
}

/** Points multiplier right now: combo steps plus Frenzy doubling. */
export function currentMultiplier(score, now) {
  const comboStep = score.combo >= 5 ? 3 : score.combo >= 3 ? 2 : 1;
  return frenzyActive(score, now) ? comboStep * 2 : comboStep;
}

/** Record a cleared player word. Returns the points it earned. */
export function addWord(score, word, points, now) {
  score.points += points;
  score.wordsCleared++;
  score.combo++;
  if (points > score.bestWordPoints) {
    score.bestWord = word;
    score.bestWordPoints = points;
  }
  if (word.length >= 6) score.frenzyUntil = now + 10000;
  return points;
}

/** Record a cascade bonus word. Returns the points it earned. */
export function addCascade(score, points, now) {
  const total = points * currentMultiplier(score, now);
  score.points += total;
  score.cascades++;
  return total;
}

/** A miss (bad word or letters not on the board) breaks the combo. */
export function addMiss(score) {
  score.combo = 0;
}

/** Seconds of Frenzy left, rounded up, or 0. */
export function frenzySecondsLeft(score, now) {
  return Math.max(0, Math.ceil((score.frenzyUntil - now) / 1000));
}
