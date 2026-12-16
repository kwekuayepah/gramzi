import type { GameStatus, KeyboardState, LetterState } from "./types";

const LETTERS_ONLY = /^[A-Z]+$/;

/** Higher wins when a key has been seen in more than one state. */
const STATE_RANK: Record<LetterState, number> = {
  absent: 0,
  present: 1,
  correct: 2,
};

export function normalizeGuess(guess: string): string {
  return guess.trim().toUpperCase();
}

/** Any letters are accepted (no dictionary), but the length must match. */
export function isValidGuess(guess: string, wordLength: number): boolean {
  return guess.length === wordLength && LETTERS_ONLY.test(guess);
}

/**
 * Scores a guess against the answer, one state per letter.
 * Repeated letters are handled the standard way: greens are claimed first,
 * then yellows are handed out left to right while unclaimed copies remain.
 */
export function scoreGuess(guess: string, answer: string): LetterState[] {
  const result: LetterState[] = Array.from({ length: guess.length }, () => "absent");
  const unclaimed = new Map<string, number>();

  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) {
      result[i] = "correct";
    } else {
      unclaimed.set(answer[i], (unclaimed.get(answer[i]) ?? 0) + 1);
    }
  }

  for (let i = 0; i < guess.length; i++) {
    if (result[i] === "correct") continue;
    const remaining = unclaimed.get(guess[i]) ?? 0;
    if (remaining > 0) {
      result[i] = "present";
      unclaimed.set(guess[i], remaining - 1);
    }
  }

  return result;
}

/** Folds one scored guess into the keyboard, never downgrading a key. */
export function mergeKeyboardState(
  previous: KeyboardState,
  guess: string,
  result: LetterState[],
): KeyboardState {
  const next: KeyboardState = { ...previous };
  for (let i = 0; i < guess.length; i++) {
    const letter = guess[i];
    const current = next[letter];
    if (current === undefined || STATE_RANK[result[i]] > STATE_RANK[current]) {
      next[letter] = result[i];
    }
  }
  return next;
}

export function getKeyboardState(guesses: string[], answer: string): KeyboardState {
  return guesses.reduce<KeyboardState>(
    (state, guess) => mergeKeyboardState(state, guess, scoreGuess(guess, answer)),
    {},
  );
}

export function getGameStatus(
  guesses: string[],
  answer: string,
  maxGuesses: number,
): GameStatus {
  if (guesses.includes(answer)) return "won";
  if (guesses.length >= maxGuesses) return "lost";
  return "playing";
}
