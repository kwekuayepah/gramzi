export type Category = "Startup" | "Tech" | "Culture";

export type Word = {
  /** Uppercase, letters only. */
  word: string;
  category: Category;
  /** Plain English, casual, never contains the word. */
  clue: string;
  whatItIs: string;
  whyPeopleCare: string;
  /** One natural sentence you could say in a meeting. */
  sayItLikeAPro: string;
};

export type LetterState = "correct" | "present" | "absent";

export type GameStatus = "playing" | "won" | "lost";

/** What we persist for the day's game. Everything else is derived from it. */
export type GameState = {
  puzzleNumber: number;
  guesses: string[];
};

export type KeyboardState = Record<string, LetterState>;

export type RevealedLetter = {
  /** Zero-based position in the word. */
  index: number;
  letter: string;
};

export type Clues = {
  length: number;
  category: Category;
  /** The one-line clue, or null while still locked. */
  hint: string | null;
  /** The revealed letter, or null while still locked. */
  revealedLetter: RevealedLetter | null;
};

export type Stats = {
  played: number;
  wins: number;
  currentStreak: number;
  maxStreak: number;
  /** distribution[i] = number of wins that took i + 1 guesses. */
  distribution: number[];
  lastCompletedPuzzle: number | null;
  lastWonPuzzle: number | null;
};
