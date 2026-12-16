import { MAX_GUESSES, SIGN_UP_SNOOZE_DAYS, STORAGE_KEYS } from "./config";
import { isValidGuess } from "./game";
import { mergeResults, parseResults, type GameResult } from "./results";
import { validateUsername } from "./usernames";
import { createEmptyStats } from "./stats";
import { parseThemePreference, type ThemePreference } from "./theme";
import type { GameState, Stats } from "./types";

/** The slice of the Web Storage API we use. Lets tests pass in a fake. */
export type StorageLike = Pick<Storage, "getItem" | "setItem"> & Partial<Pick<Storage, "removeItem">>;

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

/**
 * Every finished game saved on this device, oldest first. Entries that do not
 * fit the rules (see lib/results.ts) are ignored.
 */
export function loadHistory(storage: StorageLike | null, todayPuzzle: number): GameResult[] {
  return parseResults(readJson(storage, STORAGE_KEYS.history), todayPuzzle)?.results ?? [];
}

export function saveHistory(storage: StorageLike | null, history: readonly GameResult[]): void {
  writeJson(storage, STORAGE_KEYS.history, mergeResults(history, []));
}

/** Adds one finished game. A puzzle already in the history is left as it is. */
export function addToHistory(
  storage: StorageLike | null,
  result: GameResult,
  todayPuzzle: number,
): GameResult[] {
  const history = mergeResults(loadHistory(storage, todayPuzzle), [result]);
  saveHistory(storage, history);
  return history;
}

/** Whether this browser may be signed in, so the page knows to ask the server. */
export function hasAccountHint(storage: StorageLike | null): boolean {
  return readJson(storage, STORAGE_KEYS.accountHint) === true;
}

export function setAccountHint(storage: StorageLike | null, value: boolean): void {
  writeJson(storage, STORAGE_KEYS.accountHint, value);
}

/** True while "Not now" is still in force for the sign-up prompt. */
export function isSignUpSnoozed(
  storage: StorageLike | null,
  now: Date,
  snoozeDays: number = SIGN_UP_SNOOZE_DAYS,
): boolean {
  const snoozedAt = readJson(storage, STORAGE_KEYS.signUpSnoozedAt);
  if (typeof snoozedAt !== "number" || !Number.isFinite(snoozedAt)) return false;
  const elapsed = now.getTime() - snoozedAt;
  // A time in the future means the clock changed; do not hide the prompt forever.
  return elapsed >= 0 && elapsed < snoozeDays * 86_400_000;
}

export function snoozeSignUp(storage: StorageLike | null, now: Date): void {
  writeJson(storage, STORAGE_KEYS.signUpSnoozedAt, now.getTime());
}

/**
 * Forgets the stats and history on this device. Used after signing out or
 * deleting an account, so the next person on this browser starts clean and
 * cannot upload someone else's games.
 */
export function clearProgress(storage: StorageLike | null, maxGuesses: number = MAX_GUESSES): void {
  // Today's board goes too: a finished board would be read back into the history.
  writeJson(storage, STORAGE_KEYS.game, null);
  saveHistory(storage, []);
  saveStats(storage, createEmptyStats(maxGuesses));
  setAccountHint(storage, false);
}

/** The username from an invite link this visitor opened, if it is still waiting. */
export function loadPendingInvite(storage: StorageLike | null): string | null {
  const check = validateUsername(readJson(storage, STORAGE_KEYS.pendingInvite));
  return check.ok ? check.username : null;
}

/** Pass null once the invite has been used or has turned out to be no good. */
export function savePendingInvite(storage: StorageLike | null, username: string | null): void {
  writeJson(storage, STORAGE_KEYS.pendingInvite, username);
}
