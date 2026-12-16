import { describe, expect, it } from "vitest";
import { STORAGE_KEYS } from "@/lib/config";
import { createEmptyStats, recordResult } from "@/lib/stats";
import {
  hasSeenHelp,
  loadGuesses,
  loadStats,
  markHelpSeen,
  saveGame,
  saveStats,
  type StorageLike,
} from "@/lib/storage";

function fakeStorage(initial: Record<string, string> = {}): StorageLike & {
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

const brokenStorage: StorageLike = {
  getItem: () => {
    throw new Error("blocked");
  },
  setItem: () => {
    throw new Error("quota exceeded");
  },
};

describe("game state", () => {
  it("round-trips today's guesses", () => {
    const storage = fakeStorage();
    saveGame(storage, { puzzleNumber: 5, guesses: ["TAXIS", "PIVOT"] });
    expect(loadGuesses(storage, 5, 5, 6)).toEqual(["TAXIS", "PIVOT"]);
  });

  it("uses a versioned key", () => {
    const storage = fakeStorage();
    saveGame(storage, { puzzleNumber: 5, guesses: [] });
    expect([...storage.data.keys()]).toEqual([STORAGE_KEYS.game]);
    expect(STORAGE_KEYS.game).toMatch(/:v\d+:/);
  });

  it("starts fresh when nothing is saved", () => {
    expect(loadGuesses(fakeStorage(), 5, 5, 6)).toEqual([]);
  });

  it("starts fresh on a new day", () => {
    const storage = fakeStorage();
    saveGame(storage, { puzzleNumber: 5, guesses: ["TAXIS"] });
    expect(loadGuesses(storage, 6, 5, 6)).toEqual([]);
  });

  it("ignores corrupt JSON", () => {
    const storage = fakeStorage({ [STORAGE_KEYS.game]: "{not json" });
    expect(loadGuesses(storage, 5, 5, 6)).toEqual([]);
  });

  it("ignores data of the wrong shape", () => {
    const cases = [
      "null",
      "42",
      JSON.stringify({ puzzleNumber: 5 }),
      JSON.stringify({ puzzleNumber: 5, guesses: "TAXIS" }),
      JSON.stringify({ puzzleNumber: 5, guesses: [1, 2] }),
      JSON.stringify({ puzzleNumber: 5, guesses: ["TOOLONG"] }),
      JSON.stringify({ puzzleNumber: 5, guesses: ["taxis"] }),
      JSON.stringify({ puzzleNumber: 5, guesses: Array(7).fill("TAXIS") }),
    ];
    for (const raw of cases) {
      const storage = fakeStorage({ [STORAGE_KEYS.game]: raw });
      expect(loadGuesses(storage, 5, 5, 6), raw).toEqual([]);
    }
  });

  it("survives storage that throws or is missing", () => {
    expect(loadGuesses(brokenStorage, 5, 5, 6)).toEqual([]);
    expect(loadGuesses(null, 5, 5, 6)).toEqual([]);
    expect(() => saveGame(brokenStorage, { puzzleNumber: 5, guesses: [] })).not.toThrow();
    expect(() => saveGame(null, { puzzleNumber: 5, guesses: [] })).not.toThrow();
  });
});

describe("stats", () => {
  it("round-trips stats", () => {
    const storage = fakeStorage();
    const stats = recordResult(createEmptyStats(6), 5, true, 3);
    saveStats(storage, stats);
    expect(loadStats(storage, 6)).toEqual(stats);
  });

  it("returns empty stats when nothing is saved", () => {
    expect(loadStats(fakeStorage(), 6)).toEqual(createEmptyStats(6));
  });

  it("returns empty stats for corrupt or misshapen data", () => {
    const good = recordResult(createEmptyStats(6), 5, true, 3);
    const cases = [
      "{not json",
      "[]",
      JSON.stringify({ ...good, played: "1" }),
      JSON.stringify({ ...good, wins: -1 }),
      JSON.stringify({ ...good, distribution: [0, 0, 1] }),
      JSON.stringify({ ...good, distribution: [0, 0, "1", 0, 0, 0] }),
      JSON.stringify({ ...good, lastWonPuzzle: "5" }),
    ];
    for (const raw of cases) {
      const storage = fakeStorage({ [STORAGE_KEYS.stats]: raw });
      expect(loadStats(storage, 6), raw).toEqual(createEmptyStats(6));
    }
  });

  it("survives storage that throws or is missing", () => {
    expect(loadStats(brokenStorage, 6)).toEqual(createEmptyStats(6));
    expect(loadStats(null, 6)).toEqual(createEmptyStats(6));
    expect(() => saveStats(brokenStorage, createEmptyStats(6))).not.toThrow();
  });
});

describe("how-to-play flag", () => {
  it("is false on a first visit and true after it is marked", () => {
    const storage = fakeStorage();
    expect(hasSeenHelp(storage)).toBe(false);
    markHelpSeen(storage);
    expect(hasSeenHelp(storage)).toBe(true);
  });

  it("treats corrupt or unexpected data as not seen", () => {
    expect(hasSeenHelp(fakeStorage({ [STORAGE_KEYS.seenHelp]: "{oops" }))).toBe(false);
    expect(hasSeenHelp(fakeStorage({ [STORAGE_KEYS.seenHelp]: '"yes"' }))).toBe(false);
  });

  it("survives storage that throws or is missing", () => {
    expect(hasSeenHelp(brokenStorage)).toBe(false);
    expect(hasSeenHelp(null)).toBe(false);
    expect(() => markHelpSeen(brokenStorage)).not.toThrow();
  });
});
