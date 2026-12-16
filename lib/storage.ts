import { MAX_GUESSES, STORAGE_KEYS } from "./config";
import { isValidGuess } from "./game";
import { createEmptyStats } from "./stats";
import { parseThemePreference, type ThemePreference } from "./theme";
import type { GameState, Stats } from "./types";

/** The slice of the Web Storage API we use. Lets tests pass in a fake. */
export type StorageLike = Pick<Storage, "getItem" | "setItem">;

/** localStorage can be missing or blocked (private mode, strict settings). */
export function getBrowserStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function readJson(storage: StorageLike | null, key: string): unknown {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeJson(storage: StorageLike | null, key: string, value: unknown): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked. The game still works, it just won't persist.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isPuzzleRef(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isInteger(value));
}

/**
 * Returns today's saved guesses, or an empty list if there is nothing usable:
 * no save, a save from another day, or data that does not fit today's word.
 */
export function loadGuesses(
  storage: StorageLike | null,
  puzzleNumber: number,
  wordLength: number,
  maxGuesses: number = MAX_GUESSES,
): string[] {
  const saved = readJson(storage, STORAGE_KEYS.game);
  if (!isRecord(saved) || saved.puzzleNumber !== puzzleNumber) return [];

  const { guesses } = saved;
  if (!Array.isArray(guesses) || guesses.length > maxGuesses) return [];

  const allValid = guesses.every(
    (guess) => typeof guess === "string" && isValidGuess(guess, wordLength),
  );
  return allValid ? (guesses as string[]) : [];
}

export function saveGame(storage: StorageLike | null, game: GameState): void {
  writeJson(storage, STORAGE_KEYS.game, game);
}

export function loadStats(storage: StorageLike | null, maxGuesses: number = MAX_GUESSES): Stats {
  const saved = readJson(storage, STORAGE_KEYS.stats);
  const empty = createEmptyStats(maxGuesses);
  if (!isRecord(saved)) return empty;

  const { played, wins, currentStreak, maxStreak, distribution } = saved;
  const { lastCompletedPuzzle, lastWonPuzzle } = saved;

  const valid =
    isCount(played) &&
    isCount(wins) &&
    isCount(currentStreak) &&
    isCount(maxStreak) &&
    Array.isArray(distribution) &&
    distribution.length === maxGuesses &&
    distribution.every(isCount) &&
    isPuzzleRef(lastCompletedPuzzle) &&
    isPuzzleRef(lastWonPuzzle);

  if (!valid) return empty;

  return {
    played,
    wins,
    currentStreak,
    maxStreak,
    distribution: distribution as number[],
    lastCompletedPuzzle,
    lastWonPuzzle,
  };
}

export function saveStats(storage: StorageLike | null, stats: Stats): void {
  writeJson(storage, STORAGE_KEYS.stats, stats);
}

/** True once the player has dismissed the "How to play" intro. */
export function hasSeenHelp(storage: StorageLike | null): boolean {
  return readJson(storage, STORAGE_KEYS.seenHelp) === true;
}

export function markHelpSeen(storage: StorageLike | null): void {
  writeJson(storage, STORAGE_KEYS.seenHelp, true);
}

export function loadThemePreference(storage: StorageLike | null): ThemePreference {
  return parseThemePreference(readJson(storage, STORAGE_KEYS.theme));
}

export function saveThemePreference(storage: StorageLike | null, preference: ThemePreference): void {
  writeJson(storage, STORAGE_KEYS.theme, preference);
}

export function loadHighContrast(storage: StorageLike | null): boolean {
  return readJson(storage, STORAGE_KEYS.highContrast) === true;
}

export function saveHighContrast(storage: StorageLike | null, enabled: boolean): void {
  writeJson(storage, STORAGE_KEYS.highContrast, enabled);
}
