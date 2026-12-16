import { describe, expect, it } from "vitest";
import { MAX_RESULTS_PER_SYNC, STORAGE_KEYS } from "@/lib/config";
import {
  buildResult,
  findNewResults,
  isGameResult,
  mergeResults,
  parseResults,
  type GameResult,
} from "@/lib/results";
import { createResultChecker, createResultSchema } from "@/lib/results-schema";
import {
  addToHistory,
  clearProgress,
  hasAccountHint,
  isSignUpSnoozed,
  loadHistory,
  loadStats,
  saveHistory,
  setAccountHint,
  snoozeSignUp,
  type StorageLike,
} from "@/lib/storage";
import { computeStats } from "@/lib/streaks";

const win = (puzzleNumber: number, guesses = 3, nudgesUsed = 0): GameResult => ({
  puzzleNumber,
  won: true,
  guesses,
  nudgesUsed,
});
const loss = (puzzleNumber: number): GameResult => ({
  puzzleNumber,
  won: false,
  guesses: null,
  nudgesUsed: 2,
});

function fakeStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

// The server's schema and the browser's plain check must give the same answer.
describe.each([
  ["the server schema", (today: number) => (value: unknown) => createResultSchema(today).safeParse(value).success],
  ["the browser check", (today: number) => (value: unknown) => isGameResult(value, today)],
])("result validation by %s", (_name, makeAccepts) => {
  const TODAY = 10;
  const accepts = makeAccepts(TODAY);

  it("accepts a win and a loss", () => {
    expect(accepts(win(10, 1))).toBe(true);
    expect(accepts(win(1, 6, 3))).toBe(true);
    expect(accepts(loss(9))).toBe(true);
  });

  it("accepts today's puzzle and any earlier one, but not a future one", () => {
    expect(accepts(win(TODAY))).toBe(true);
    expect(accepts(win(1))).toBe(true);
    expect(accepts(win(TODAY + 1))).toBe(false);
    expect(accepts(win(0))).toBe(false);
    expect(accepts(win(-3))).toBe(false);
  });

  it("keeps guesses between 1 and 6", () => {
    expect(accepts(win(5, 0))).toBe(false);
    expect(accepts(win(5, 7))).toBe(false);
    expect(accepts(win(5, 2.5))).toBe(false);
  });

  it("keeps nudges between 0 and 3", () => {
    expect(accepts(win(5, 3, -1))).toBe(false);
    expect(accepts(win(5, 3, 4))).toBe(false);
    expect(accepts(win(5, 3, 1.5))).toBe(false);
  });

  it("requires won to agree with guesses", () => {
    expect(accepts({ puzzleNumber: 5, won: true, guesses: null, nudgesUsed: 0 })).toBe(false);
    expect(accepts({ puzzleNumber: 5, won: false, guesses: 6, nudgesUsed: 0 })).toBe(false);
  });

  it("rejects wrong types, missing fields and extra fields", () => {
    expect(accepts({ ...win(5), puzzleNumber: "5" })).toBe(false);
    expect(accepts({ ...win(5), won: "true" })).toBe(false);
    expect(accepts({ puzzleNumber: 5, won: true, guesses: 3 })).toBe(false);
    expect(accepts({ ...win(5), userId: "someone-else" })).toBe(false);
    expect(accepts(null)).toBe(false);
    expect(accepts("win")).toBe(false);
  });

  it("rejects things that are not a plain result object", () => {
    for (const value of [undefined, 5, true, [], [win(1)], () => win(1), NaN]) {
      expect(accepts(value)).toBe(false);
    }
    expect(accepts({ ...win(5), puzzleNumber: NaN })).toBe(false);
    expect(accepts({ ...win(5), puzzleNumber: Infinity })).toBe(false);
    expect(accepts({ ...win(5), guesses: "3" })).toBe(false);
    expect(accepts({ ...win(5), nudgesUsed: null })).toBe(false);
  });
});

describe("parsing a list of results", () => {
  const TODAY = 10;

  it("gives the same result with the server's checker", () => {
    const input = [win(1), { nonsense: true }, win(99), loss(2), null, win(1, 6)];
    expect(parseResults(input, TODAY, createResultChecker(TODAY))).toEqual(parseResults(input, TODAY));
  });

  it("drops bad entries one by one and keeps the good ones", () => {
    const parsed = parseResults([win(1), { nonsense: true }, win(99), loss(2), null], TODAY);
    expect(parsed).toEqual({ results: [win(1), loss(2)], rejected: 3 });
  });

  it("keeps the first entry when a puzzle is listed twice", () => {
    expect(parseResults([win(4, 2), win(4, 6)], TODAY)).toEqual({ results: [win(4, 2)], rejected: 1 });
  });

  it("refuses input that is not a list or is absurdly long", () => {
    expect(parseResults("[]", TODAY)).toBeNull();
    expect(parseResults({ length: 1 }, TODAY)).toBeNull();
    expect(parseResults(undefined, TODAY)).toBeNull();
    expect(parseResults(new Array(MAX_RESULTS_PER_SYNC + 1).fill(win(1)), TODAY)).toBeNull();
    expect(parseResults([], TODAY)).toEqual({ results: [], rejected: 0 });
  });
});

describe("buildResult", () => {
  it("records a win with its guess count and the clues unlocked", () => {
    expect(buildResult(7, "won", 1)).toEqual({ puzzleNumber: 7, won: true, guesses: 1, nudgesUsed: 0 });
    expect(buildResult(7, "won", 3)).toEqual({ puzzleNumber: 7, won: true, guesses: 3, nudgesUsed: 1 });
    expect(buildResult(7, "won", 5)).toEqual({ puzzleNumber: 7, won: true, guesses: 5, nudgesUsed: 2 });
  });

  it("records a loss without a guess count", () => {
    expect(buildResult(7, "lost", 6)).toEqual({ puzzleNumber: 7, won: false, guesses: null, nudgesUsed: 2 });
  });

  it("has nothing to record mid-game", () => {
    expect(buildResult(7, "playing", 2)).toBeNull();
  });

  it("always passes validation", () => {
    const schema = createResultSchema(7);
    for (let guesses = 1; guesses <= 6; guesses++) {
      expect(schema.safeParse(buildResult(7, "won", guesses)).success).toBe(true);
      expect(isGameResult(buildResult(7, "won", guesses), 7)).toBe(true);
    }
    expect(schema.safeParse(buildResult(7, "lost", 6)).success).toBe(true);
    expect(isGameResult(buildResult(7, "lost", 6), 7)).toBe(true);
  });
});

describe("merging guest progress into an account", () => {
  it("uploads everything on a first sign-in to an empty account", () => {
    const guest = [win(1), win(2), loss(3)];
    expect(findNewResults(guest, [])).toEqual(guest);
    expect(mergeResults([], guest)).toEqual(guest);
  });

  it("skips puzzles the account already has", () => {
    const account = [win(1, 2), win(2, 2)];
    const guest = [win(2, 5), win(3, 4)];
    expect(findNewResults(guest, account)).toEqual([win(3, 4)]);
  });

  it("never overwrites what the account already has", () => {
    const account = [win(2, 2)];
    const guest = [loss(2)];
    expect(mergeResults(account, guest)).toEqual([win(2, 2)]);
  });

  it("joins two devices without losing anything", () => {
    const phone = [win(1), win(2), win(5)];
    const laptop = [win(3), win(4), loss(6)];
    const merged = mergeResults(phone, laptop);
    expect(merged.map((result) => result.puzzleNumber)).toEqual([1, 2, 3, 4, 5, 6]);
    // Five wins in a row across both devices, then a loss.
    expect(computeStats(merged, 6)).toMatchObject({ played: 6, wins: 5, maxStreak: 5, currentStreak: 0 });
  });

  it("gives the same answer whichever device signs in first", () => {
    const phone = [win(1), win(3)];
    const laptop = [win(2), win(4)];
    const phoneFirst = mergeResults(mergeResults([], phone), laptop);
    const laptopFirst = mergeResults(mergeResults([], laptop), phone);
    expect(phoneFirst).toEqual(laptopFirst);
  });

  it("is safe to repeat", () => {
    const account = [win(1), win(2)];
    const once = mergeResults(account, [win(3)]);
    expect(mergeResults(once, [win(3)])).toEqual(once);
    expect(findNewResults([win(3)], once)).toEqual([]);
  });

  it("carries a 6-day guest streak over intact", () => {
    const guest = [1, 2, 3, 4, 5, 6].map((puzzle) => win(puzzle));
    const account = mergeResults([], findNewResults(guest, []));
    expect(computeStats(account, 6).currentStreak).toBe(6);
  });

  it("does not mutate either list", () => {
    const a = [win(2)];
    const b = [win(1)];
    mergeResults(a, b);
    expect(a).toEqual([win(2)]);
    expect(b).toEqual([win(1)]);
  });
});

describe("history on the device", () => {
  it("starts empty and adds one entry per finished game", () => {
    const storage = fakeStorage();
    expect(loadHistory(storage, 5)).toEqual([]);
    addToHistory(storage, win(1), 5);
    addToHistory(storage, loss(2), 5);
    expect(loadHistory(storage, 5)).toEqual([win(1), loss(2)]);
  });

  it("does not replace a puzzle that is already saved", () => {
    const storage = fakeStorage();
    addToHistory(storage, win(1, 2), 5);
    addToHistory(storage, loss(1), 5);
    expect(loadHistory(storage, 5)).toEqual([win(1, 2)]);
  });

  it("ignores corrupt or tampered data", () => {
    expect(loadHistory(fakeStorage({ [STORAGE_KEYS.history]: "{not json" }), 5)).toEqual([]);
    expect(loadHistory(fakeStorage({ [STORAGE_KEYS.history]: '"hello"' }), 5)).toEqual([]);
    const mixed = JSON.stringify([win(1), { puzzleNumber: 2, won: true, guesses: 99, nudgesUsed: 0 }]);
    expect(loadHistory(fakeStorage({ [STORAGE_KEYS.history]: mixed }), 5)).toEqual([win(1)]);
  });

  it("copes with storage being unavailable", () => {
    expect(loadHistory(null, 5)).toEqual([]);
    expect(addToHistory(null, win(1), 5)).toEqual([win(1)]);
    expect(() => clearProgress(null)).not.toThrow();
  });

  it("forgets stats, history, the board and the account hint when cleared", () => {
    const storage = fakeStorage();
    saveHistory(storage, [win(1), win(2)]);
    setAccountHint(storage, true);
    storage.setItem(STORAGE_KEYS.game, JSON.stringify({ puzzleNumber: 2, guesses: ["PIVOT"] }));

    clearProgress(storage);

    expect(loadHistory(storage, 5)).toEqual([]);
    expect(loadStats(storage).played).toBe(0);
    expect(hasAccountHint(storage)).toBe(false);
    // Today's board goes too, or it would be read straight back into the history.
    expect(storage.getItem(STORAGE_KEYS.game)).not.toContain("PIVOT");
  });
});

describe("the sign-up prompt snooze", () => {
  const start = new Date("2026-12-16T10:00:00Z");
  const after = (days: number) => new Date(start.getTime() + days * 86_400_000);

  it("is not snoozed until the player says not now", () => {
    expect(isSignUpSnoozed(fakeStorage(), start)).toBe(false);
  });

  it("hides the prompt for 7 days, then shows it again", () => {
    const storage = fakeStorage();
    snoozeSignUp(storage, start);
    expect(isSignUpSnoozed(storage, start)).toBe(true);
    expect(isSignUpSnoozed(storage, after(6.99))).toBe(true);
    expect(isSignUpSnoozed(storage, after(7))).toBe(false);
    expect(isSignUpSnoozed(storage, after(30))).toBe(false);
  });

  it("does not hide the prompt forever if the clock goes backwards or the value is junk", () => {
    const storage = fakeStorage();
    snoozeSignUp(storage, after(10));
    expect(isSignUpSnoozed(storage, start)).toBe(false);
    expect(isSignUpSnoozed(fakeStorage({ [STORAGE_KEYS.signUpSnoozedAt]: '"soon"' }), start)).toBe(false);
  });
});
