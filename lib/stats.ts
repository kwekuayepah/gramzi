import { MAX_GUESSES } from "./config";
import type { Stats } from "./types";

export function createEmptyStats(maxGuesses: number = MAX_GUESSES): Stats {
  return {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    distribution: Array.from({ length: maxGuesses }, () => 0),
    lastCompletedPuzzle: null,
    lastWonPuzzle: null,
  };
}

/**
 * Returns new stats with one finished game added.
 * Recording the same puzzle twice is a no-op, so a refresh can never double count.
 */
export function recordResult(
  stats: Stats,
  puzzleNumber: number,
  won: boolean,
  guessCount: number,
): Stats {
  if (stats.lastCompletedPuzzle === puzzleNumber) return stats;

  const base = { ...stats, played: stats.played + 1, lastCompletedPuzzle: puzzleNumber };
  if (!won) return { ...base, currentStreak: 0 };

  const continuesStreak = stats.lastWonPuzzle === puzzleNumber - 1;
  const currentStreak = continuesStreak ? stats.currentStreak + 1 : 1;

  return {
    ...base,
    wins: stats.wins + 1,
    currentStreak,
    maxStreak: Math.max(stats.maxStreak, currentStreak),
    distribution: stats.distribution.map((count, index) =>
      index === guessCount - 1 ? count + 1 : count,
    ),
    lastWonPuzzle: puzzleNumber,
  };
}

/** The streak to display today: it is gone if a day was skipped. */
export function getCurrentStreak(stats: Stats, puzzleNumber: number): number {
  if (stats.lastWonPuzzle === null) return 0;
  return stats.lastWonPuzzle >= puzzleNumber - 1 ? stats.currentStreak : 0;
}

export function getWinPercent(stats: Stats): number {
  return stats.played === 0 ? 0 : Math.round((stats.wins / stats.played) * 100);
}
