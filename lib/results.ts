import { countCluesUsed } from "./clues";
import { MAX_GUESSES, MAX_NUDGES, MAX_RESULTS_PER_SYNC } from "./config";
import type { GameStatus } from "./types";

/** One finished game. The same shape in the browser, on the wire and in the database. */
export type GameResult = {
  puzzleNumber: number;
  won: boolean;
  /** How many guesses the win took. Null for a loss. */
  guesses: number | null;
  /** How many clues had unlocked by the end. */
  nudgesUsed: number;
};

/** A whole number within a range, and nothing else (no strings, no NaN). */
function isIntegerBetween(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

const RESULT_KEYS = ["guesses", "nudgesUsed", "puzzleNumber", "won"];

/**
 * The rules a result must pass: the puzzle is today's or an earlier one, a
 * win took 1 to 6 guesses, a loss has no guess count, the clue count is in
 * range, and there are no other fields.
 *
 * This plain version runs in the browser on data read back from the device.
 * The server checks the same rules again with a schema (lib/results-schema.ts);
 * a test keeps the two in agreement.
 */
export function isGameResult(
  value: unknown,
  todayPuzzle: number,
  maxGuesses: number = MAX_GUESSES,
): value is GameResult {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const entry = value as Record<string, unknown>;
  if (Object.keys(entry).sort().join() !== RESULT_KEYS.join()) return false;

  return (
    isIntegerBetween(entry.puzzleNumber, 1, todayPuzzle) &&
    typeof entry.won === "boolean" &&
    (entry.guesses === null || isIntegerBetween(entry.guesses, 1, maxGuesses)) &&
    entry.won === (entry.guesses !== null) &&
    isIntegerBetween(entry.nudgesUsed, 0, MAX_NUDGES)
  );
}

export type ParsedResults = {
  results: GameResult[];
  /** How many entries were thrown away for breaking the rules. */
  rejected: number;
};

/**
 * Checks a list of results from an untrusted source. Bad entries are dropped
 * one by one, so a single broken entry cannot block the rest. Returns null
 * when the input is not a list at all, or is unreasonably long.
 *
 * `isValid` decides what counts as a good entry; the server passes its schema.
 */
export function parseResults(
  input: unknown,
  todayPuzzle: number,
  isValid: (entry: unknown) => entry is GameResult = (entry): entry is GameResult =>
    isGameResult(entry, todayPuzzle),
): ParsedResults | null {
  if (!Array.isArray(input) || input.length > MAX_RESULTS_PER_SYNC) return null;

  const results = mergeResults(input.filter(isValid), []);
  return { results, rejected: input.length - results.length };
}

/**
 * Joins two histories into one, oldest first, with one entry per puzzle.
 * When both have the same puzzle, `primary` wins: nothing already saved is
 * ever overwritten.
 */
export function mergeResults(
  primary: readonly GameResult[],
  secondary: readonly GameResult[],
): GameResult[] {
  const byPuzzle = new Map<number, GameResult>();
  for (const result of [...primary, ...secondary]) {
    if (!byPuzzle.has(result.puzzleNumber)) byPuzzle.set(result.puzzleNumber, result);
  }
  return [...byPuzzle.values()].sort((a, b) => a.puzzleNumber - b.puzzleNumber);
}

/** The entries in `candidates` for puzzles that `existing` does not have yet. */
export function findNewResults(
  candidates: readonly GameResult[],
  existing: readonly GameResult[],
): GameResult[] {
  const known = new Set(existing.map((result) => result.puzzleNumber));
  return mergeResults(candidates, []).filter((result) => !known.has(result.puzzleNumber));
}

/** The result to save for a game that has just ended. Null while it is still going. */
export function buildResult(
  puzzleNumber: number,
  status: GameStatus,
  guessCount: number,
): GameResult | null {
  if (status === "playing") return null;
  const won = status === "won";
  return {
    puzzleNumber,
    won,
    guesses: won ? guessCount : null,
    nudgesUsed: countCluesUsed(guessCount),
  };
}
