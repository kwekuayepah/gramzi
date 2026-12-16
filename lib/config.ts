/** Every tunable value in the game lives here. */

export const GAME_NAME = "Gramzi";

export const MAX_GUESSES = 6;

export const MIN_WORD_LENGTH = 4;
export const MAX_WORD_LENGTH = 8;

/**
 * UTC date (YYYY-MM-DD) of puzzle #1.
 * Set this to the day the game goes live. Changing it later renumbers every puzzle.
 */
export const EPOCH_DATE = "2026-12-16";

/**
 * When each clue unlocks, counted in submitted guesses.
 * Word length and category are always visible from the start.
 */
export const CLUE_SCHEDULE = {
  hintAfterGuess: 2,
  letterAfterGuess: 4,
} as const;

/** Bump the version when the stored shape changes; old data is then ignored. */
export const STORAGE_VERSION = 1;

export const STORAGE_KEYS = {
  game: `gramzi:v${STORAGE_VERSION}:game`,
  stats: `gramzi:v${STORAGE_VERSION}:stats`,
  seenHelp: `gramzi:v${STORAGE_VERSION}:seen-help`,
} as const;

export const KEYBOARD_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"] as const;

export const SHARE_EMOJI = {
  correct: "🟩",
  present: "🟨",
  absent: "⬛",
} as const;

/** How often an open tab checks whether the UTC day has rolled over. */
export const DAY_CHECK_INTERVAL_MS = 60_000;

/** Tile animation timings, in milliseconds. The CSS keyframes live in app/globals.css. */
export const ANIMATION = {
  /** One tile flipping over to show its colour. */
  revealMs: 450,
  /** Gap between one tile starting its flip and the next. */
  revealStaggerMs: 110,
  /** One tile hopping when the word is solved. */
  bounceMs: 600,
  /** Gap between one tile starting its hop and the next. */
  bounceStaggerMs: 90,
  /** Breather between the last animation and the result appearing. */
  resultPauseMs: 350,
} as const;
