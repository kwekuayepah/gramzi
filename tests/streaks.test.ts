import { describe, expect, it } from "vitest";
import { getPuzzleNumber } from "@/lib/daily";
import type { GameResult } from "@/lib/results";
import { recordResult, createEmptyStats } from "@/lib/stats";
import { computeStats, getSavedMessage, summarizeDeviceStats } from "@/lib/streaks";

const win = (puzzleNumber: number, guesses = 3): GameResult => ({
  puzzleNumber,
  won: true,
  guesses,
  nudgesUsed: 0,
});
const loss = (puzzleNumber: number): GameResult => ({
  puzzleNumber,
  won: false,
  guesses: null,
  nudgesUsed: 2,
});

describe("computeStats", () => {
  it("is all zeros with no games", () => {
    expect(computeStats([], 10)).toEqual({
      played: 0,
      wins: 0,
      winPercent: 0,
      currentStreak: 0,
      maxStreak: 0,
      distribution: [0, 0, 0, 0, 0, 0],
    });
  });

  it("counts a run of consecutive wins ending today", () => {
    const stats = computeStats([win(5), win(6), win(7)], 7);
    expect(stats.currentStreak).toBe(3);
    expect(stats.maxStreak).toBe(3);
    expect(stats.played).toBe(3);
    expect(stats.winPercent).toBe(100);
  });

  it("keeps the streak alive while today has not been played yet", () => {
    expect(computeStats([win(5), win(6)], 7).currentStreak).toBe(2);
  });

  it("drops the streak once a whole day has been skipped", () => {
    const stats = computeStats([win(5), win(6)], 8);
    expect(stats.currentStreak).toBe(0);
    expect(stats.maxStreak).toBe(2);
  });

  it("starts again after a gap between played days", () => {
    const stats = computeStats([win(1), win(2), win(3), win(5), win(6)], 6);
    expect(stats.currentStreak).toBe(2);
    expect(stats.maxStreak).toBe(3);
  });

  it("resets to 0 on a loss today", () => {
    const stats = computeStats([win(4), win(5), loss(6)], 6);
    expect(stats.currentStreak).toBe(0);
    expect(stats.maxStreak).toBe(2);
    expect(stats.played).toBe(3);
    expect(stats.wins).toBe(2);
    expect(stats.winPercent).toBe(67);
  });

  it("treats a loss in the middle as the end of one streak and the start of the next", () => {
    const stats = computeStats([win(1), win(2), loss(3), win(4), win(5), win(6)], 6);
    expect(stats.currentStreak).toBe(3);
    expect(stats.maxStreak).toBe(3);
  });

  it("does not count yesterday's loss as part of a streak", () => {
    expect(computeStats([win(4), loss(5)], 6).currentStreak).toBe(0);
  });

  it("builds the guess distribution from wins only", () => {
    const stats = computeStats([win(1, 1), win(2, 4), win(3, 4), loss(4), win(5, 6)], 5);
    expect(stats.distribution).toEqual([1, 0, 0, 2, 0, 1]);
  });

  it("does not care what order the results arrive in", () => {
    const ordered = [win(1), win(2), loss(3), win(4)];
    const shuffled = [ordered[3], ordered[1], ordered[0], ordered[2]];
    expect(computeStats(shuffled, 4)).toEqual(computeStats(ordered, 4));
  });

  it("counts a puzzle once even if it appears twice", () => {
    const stats = computeStats([win(1, 2), win(1, 5), win(2)], 2);
    expect(stats.played).toBe(2);
    expect(stats.distribution[1]).toBe(1);
    expect(stats.distribution[4]).toBe(0);
  });

  it("ignores results dated after today", () => {
    const stats = computeStats([win(3), win(4), win(9)], 4);
    expect(stats.played).toBe(2);
    expect(stats.currentStreak).toBe(2);
  });

  it("does not mutate its input", () => {
    const results = [win(2), win(1)];
    computeStats(results, 2);
    expect(results.map((result) => result.puzzleNumber)).toEqual([2, 1]);
  });

  describe("across the UTC day boundary", () => {
    const epoch = "2026-12-16";
    const puzzleAt = (iso: string) => getPuzzleNumber(new Date(iso), epoch);

    it("gives 23:59:59 UTC and 00:00:00 UTC different puzzles", () => {
      expect(puzzleAt("2026-12-17T23:59:59Z")).toBe(2);
      expect(puzzleAt("2026-12-18T00:00:00Z")).toBe(3);
    });

    it("continues a streak won just before and just after midnight UTC", () => {
      const results = [win(puzzleAt("2026-12-17T23:59:59Z")), win(puzzleAt("2026-12-18T00:00:01Z"))];
      expect(computeStats(results, puzzleAt("2026-12-18T00:00:01Z")).currentStreak).toBe(2);
    });

    it("still shows yesterday's streak one second into the new UTC day", () => {
      const results = [win(1), win(2)];
      expect(computeStats(results, puzzleAt("2026-12-18T00:00:01Z")).currentStreak).toBe(2);
    });

    it("loses the streak one second into the day after that", () => {
      const results = [win(1), win(2)];
      expect(computeStats(results, puzzleAt("2026-12-19T00:00:01Z")).currentStreak).toBe(0);
    });

    it("uses the UTC day, not the local one, for a player far from UTC", () => {
      // 10:30 on the 18th in Auckland (UTC+13) is still the 17th in UTC.
      expect(puzzleAt("2026-12-18T10:30:00+13:00")).toBe(2);
      // 20:30 on the 17th in Honolulu (UTC-10) is already the 18th in UTC.
      expect(puzzleAt("2026-12-17T20:30:00-10:00")).toBe(3);
    });
  });
});

describe("summarizeDeviceStats", () => {
  it("matches computeStats for the same games", () => {
    const games = [win(1, 2), win(2, 3), loss(3), win(4, 3), win(5, 6)];
    let stats = createEmptyStats(6);
    for (const game of games) {
      stats = recordResult(stats, game.puzzleNumber, game.won, game.guesses ?? 6);
    }
    for (const today of [5, 6, 7]) {
      expect(summarizeDeviceStats(stats, today)).toEqual(computeStats(games, today));
    }
  });
});

describe("getSavedMessage", () => {
  it("names the streak that was saved", () => {
    expect(getSavedMessage(computeStats([win(1), win(2), win(3), win(4), win(5), win(6)], 6))).toBe(
      "Your 6-day streak is saved.",
    );
    expect(getSavedMessage(computeStats([win(1)], 1))).toBe("Your 1-day streak is saved.");
  });

  it("falls back when there is no streak to speak of", () => {
    expect(getSavedMessage(computeStats([loss(1)], 1))).toBe("Your progress is saved.");
    expect(getSavedMessage(computeStats([], 1))).toBe("You're signed in.");
  });
});
