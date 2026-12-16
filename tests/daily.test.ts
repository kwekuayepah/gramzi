import { describe, expect, it } from "vitest";
import { getDailyWord, getPuzzleNumber, getWordForPuzzle } from "@/lib/daily";
import type { Word } from "@/lib/types";

const EPOCH = "2026-01-10";

function word(text: string): Word {
  return {
    word: text,
    category: "Tech",
    clue: "",
    whatItIs: "",
    whyPeopleCare: "",
    sayItLikeAPro: "",
  };
}

const LIST = [word("ONE"), word("TWO"), word("THREE")];

describe("getPuzzleNumber", () => {
  it("is 1 for the whole epoch day in UTC", () => {
    expect(getPuzzleNumber(new Date("2026-01-10T00:00:00Z"), EPOCH)).toBe(1);
    expect(getPuzzleNumber(new Date("2026-01-10T23:59:59.999Z"), EPOCH)).toBe(1);
  });

  it("ticks over exactly at UTC midnight", () => {
    expect(getPuzzleNumber(new Date("2026-01-11T00:00:00Z"), EPOCH)).toBe(2);
  });

  it("uses the UTC date, not the local one", () => {
    // 8pm on the 10th in New York is already the 11th in UTC.
    expect(getPuzzleNumber(new Date("2026-01-10T20:00:00-05:00"), EPOCH)).toBe(2);
    // 3am on the 11th in Tokyo is still the 10th in UTC.
    expect(getPuzzleNumber(new Date("2026-01-11T03:00:00+09:00"), EPOCH)).toBe(1);
  });

  it("counts across months, years and leap days", () => {
    expect(getPuzzleNumber(new Date("2027-01-10T12:00:00Z"), EPOCH)).toBe(366);
    expect(getPuzzleNumber(new Date("2028-03-01T12:00:00Z"), "2028-02-28")).toBe(3);
  });

  it("goes to zero and below before the epoch", () => {
    expect(getPuzzleNumber(new Date("2026-01-09T12:00:00Z"), EPOCH)).toBe(0);
    expect(getPuzzleNumber(new Date("2026-01-08T12:00:00Z"), EPOCH)).toBe(-1);
  });
});

describe("getWordForPuzzle", () => {
  it("follows the list order starting from puzzle 1", () => {
    expect(getWordForPuzzle(1, LIST).word).toBe("ONE");
    expect(getWordForPuzzle(3, LIST).word).toBe("THREE");
  });

  it("wraps around when the list runs out", () => {
    expect(getWordForPuzzle(4, LIST).word).toBe("ONE");
    expect(getWordForPuzzle(8, LIST).word).toBe("TWO");
  });

  it("still returns a word before the epoch", () => {
    expect(getWordForPuzzle(0, LIST).word).toBe("THREE");
    expect(getWordForPuzzle(-1, LIST).word).toBe("TWO");
  });
});

describe("getDailyWord", () => {
  it("gives everyone the same word on the same UTC day", () => {
    const morning = getDailyWord(new Date("2026-01-11T00:00:01Z"), LIST, EPOCH);
    const night = getDailyWord(new Date("2026-01-11T23:59:59Z"), LIST, EPOCH);
    expect(morning.word).toBe("TWO");
    expect(night).toBe(morning);
  });

  it("moves to the next word the next day", () => {
    expect(getDailyWord(new Date("2026-01-12T00:00:00Z"), LIST, EPOCH).word).toBe("THREE");
  });
});
