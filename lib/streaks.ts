import { MAX_GUESSES } from "./config";
import { mergeResults, type GameResult } from "./results";
import type { Stats } from "./types";

/** The numbers shown on the stats card. */
export type StatsSummary = {
  played: number;
  wins: number;
  /** Whole number from 0 to 100. */
  winPercent: number;
  currentStreak: number;
  maxStreak: number;
  /** distribution[i] = number of wins that took i + 1 guesses. */
  distribution: number[];
};

/**
 * Works out every stat from a list of finished games.
 *
 * A streak is a run of consecutive puzzle numbers that were all won. The
 * current streak is the run that reaches today's puzzle, or yesterday's if
 * today has not been played yet (the day is not over, so the streak is still
 * alive). A loss today, or a skipped day, ends it.
 *
 * Puzzle numbers change at midnight UTC, so "today" is passed in as a puzzle
 * number and this function never looks at a clock.
 */
export function computeStats(
  results: readonly GameResult[],
  todayPuzzle: number,
  maxGuesses: number = MAX_GUESSES,
): StatsSummary {
  // One entry per puzzle, oldest first; anything dated after today is ignored.
  const games = mergeResults(results, []).filter((result) => result.puzzleNumber <= todayPuzzle);

  const distribution = Array.from({ length: maxGuesses }, () => 0);
  const wonPuzzles = new Set<number>();
  let maxStreak = 0;
  let run = 0;
  let previousWin: number | null = null;

  for (const game of games) {
    if (!game.won) {
      run = 0;
      previousWin = null;
      continue;
    }
    wonPuzzles.add(game.puzzleNumber);
    if (game.guesses !== null && game.guesses >= 1 && game.guesses <= maxGuesses) {
      distribution[game.guesses - 1] += 1;
    }
    run = previousWin === game.puzzleNumber - 1 ? run + 1 : 1;
    previousWin = game.puzzleNumber;
    maxStreak = Math.max(maxStreak, run);
  }

  const playedToday = games.some((game) => game.puzzleNumber === todayPuzzle);
  // Start counting from today if it is done, otherwise from yesterday.
  let cursor = playedToday ? todayPuzzle : todayPuzzle - 1;
  let currentStreak = 0;
  while (wonPuzzles.has(cursor)) {
    currentStreak += 1;
    cursor -= 1;
  }

  const wins = wonPuzzles.size;
  return {
    played: games.length,
    wins,
    winPercent: games.length === 0 ? 0 : Math.round((wins / games.length) * 100),
    currentStreak,
    maxStreak,
    distribution,
  };
}

/** The same card figures for a guest, from the running totals kept on the device. */
export function summarizeDeviceStats(stats: Stats, todayPuzzle: number): StatsSummary {
  const streakAlive = stats.lastWonPuzzle !== null && stats.lastWonPuzzle >= todayPuzzle - 1;
  return {
    played: stats.played,
    wins: stats.wins,
    winPercent: stats.played === 0 ? 0 : Math.round((stats.wins / stats.played) * 100),
    currentStreak: streakAlive ? stats.currentStreak : 0,
    maxStreak: stats.maxStreak,
    distribution: stats.distribution,
  };
}

/** The line that confirms a guest's progress made it into their account. */
export function getSavedMessage(summary: StatsSummary): string {
  if (summary.currentStreak > 0) return `Your ${summary.currentStreak}-day streak is saved.`;
  if (summary.played > 0) return "Your progress is saved.";
  return "You're signed in.";
}
