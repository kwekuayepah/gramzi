import { describe, expect, it } from "vitest";
import { createEmptyStats, getCurrentStreak, getWinPercent, recordResult } from "@/lib/stats";

describe("createEmptyStats", () => {
  it("has one distribution slot per allowed guess", () => {
    expect(createEmptyStats(6).distribution).toEqual([0, 0, 0, 0, 0, 0]);
  });
});

describe("recordResult", () => {
  it("records a win", () => {
    const stats = recordResult(createEmptyStats(6), 10, true, 3);
    expect(stats).toMatchObject({
      played: 1,
      wins: 1,
      currentStreak: 1,
      maxStreak: 1,
      distribution: [0, 0, 1, 0, 0, 0],
      lastCompletedPuzzle: 10,
      lastWonPuzzle: 10,
    });
  });

  it("records a loss and resets the streak", () => {
    const won = recordResult(createEmptyStats(6), 10, true, 3);
    const lost = recordResult(won, 11, false, 6);
    expect(lost).toMatchObject({
      played: 2,
      wins: 1,
      currentStreak: 0,
      maxStreak: 1,
      distribution: [0, 0, 1, 0, 0, 0],
      lastCompletedPuzzle: 11,
      lastWonPuzzle: 10,
    });
  });

  it("extends the streak on consecutive days", () => {
    let stats = createEmptyStats(6);
    stats = recordResult(stats, 10, true, 3);
    stats = recordResult(stats, 11, true, 4);
    stats = recordResult(stats, 12, true, 4);
    expect(stats.currentStreak).toBe(3);
    expect(stats.maxStreak).toBe(3);
    expect(stats.distribution).toEqual([0, 0, 1, 2, 0, 0]);
  });

  it("restarts the streak after a skipped day but keeps the max", () => {
    let stats = createEmptyStats(6);
    stats = recordResult(stats, 10, true, 3);
    stats = recordResult(stats, 11, true, 3);
    stats = recordResult(stats, 13, true, 3);
    expect(stats.currentStreak).toBe(1);
    expect(stats.maxStreak).toBe(2);
  });

  it("ignores a puzzle that was already recorded", () => {
    const once = recordResult(createEmptyStats(6), 10, true, 3);
    expect(recordResult(once, 10, true, 3)).toBe(once);
    expect(recordResult(once, 10, false, 6)).toBe(once);
  });

  it("does not mutate the stats passed in", () => {
    const before = createEmptyStats(6);
    recordResult(before, 10, true, 1);
    expect(before).toEqual(createEmptyStats(6));
  });
});

describe("getCurrentStreak", () => {
  const stats = recordResult(recordResult(createEmptyStats(6), 10, true, 3), 11, true, 3);

  it("shows the streak on the day it was earned and the day after", () => {
    expect(getCurrentStreak(stats, 11)).toBe(2);
    expect(getCurrentStreak(stats, 12)).toBe(2);
  });

  it("shows zero once a day has been skipped", () => {
    expect(getCurrentStreak(stats, 13)).toBe(0);
  });

  it("shows zero for a new player", () => {
    expect(getCurrentStreak(createEmptyStats(6), 1)).toBe(0);
  });
});

describe("getWinPercent", () => {
  it("is zero before any games", () => {
    expect(getWinPercent(createEmptyStats(6))).toBe(0);
  });

  it("rounds to a whole number", () => {
    let stats = createEmptyStats(6);
    stats = recordResult(stats, 1, true, 3);
    stats = recordResult(stats, 2, true, 3);
    stats = recordResult(stats, 3, false, 6);
    expect(getWinPercent(stats)).toBe(67);
  });
});
