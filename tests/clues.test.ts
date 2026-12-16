import { describe, expect, it } from "vitest";
import { countCluesUsed, getUnlockedClues } from "@/lib/clues";
import type { Word } from "@/lib/types";

const PIVOT: Word = {
  word: "PIVOT",
  category: "Startup",
  clue: "A change of plan.",
  whatItIs: "",
  whyPeopleCare: "",
  sayItLikeAPro: "",
};

const SCHEDULE = { hintAfterGuess: 2, letterAfterGuess: 4 };

describe("getUnlockedClues", () => {
  it("shows length and category from the start, and nothing else", () => {
    expect(getUnlockedClues(PIVOT, [], SCHEDULE)).toEqual({
      length: 5,
      category: "Startup",
      hint: null,
      revealedLetter: null,
    });
  });

  it("keeps the hint locked until the scheduled guess", () => {
    expect(getUnlockedClues(PIVOT, ["AAAAA"], SCHEDULE).hint).toBeNull();
    expect(getUnlockedClues(PIVOT, ["AAAAA", "BBBBB"], SCHEDULE).hint).toBe("A change of plan.");
  });

  it("keeps the letter locked until the scheduled guess", () => {
    const three = ["AAAAA", "BBBBB", "CCCCC"];
    expect(getUnlockedClues(PIVOT, three, SCHEDULE).revealedLetter).toBeNull();
    expect(getUnlockedClues(PIVOT, [...three, "DDDDD"], SCHEDULE).revealedLetter).toEqual({
      index: 0,
      letter: "P",
    });
  });

  it("reveals the leftmost position the player has not got right", () => {
    const guesses = ["PAAAA", "AIAAA", "BBBBB", "CCCCC"];
    expect(getUnlockedClues(PIVOT, guesses, SCHEDULE).revealedLetter).toEqual({
      index: 2,
      letter: "V",
    });
  });

  it("does not count a letter that is only in the wrong spot", () => {
    const guesses = ["APAAA", "BBBBB", "CCCCC", "DDDDD"];
    expect(getUnlockedClues(PIVOT, guesses, SCHEDULE).revealedLetter?.index).toBe(0);
  });

  it("never changes the revealed letter after it unlocks", () => {
    const atUnlock = ["AAAAA", "BBBBB", "CCCCC", "DDDDD"];
    const later = [...atUnlock, "PIVOA"];
    expect(getUnlockedClues(PIVOT, later, SCHEDULE).revealedLetter).toEqual({
      index: 0,
      letter: "P",
    });
  });

  it("reveals nothing if every position was already found", () => {
    const guesses = ["PIVAA", "AAAOT", "BBBBB", "CCCCC"];
    expect(getUnlockedClues(PIVOT, guesses, SCHEDULE).revealedLetter).toBeNull();
  });

  it("follows a custom schedule", () => {
    const early = { hintAfterGuess: 0, letterAfterGuess: 1 };
    expect(getUnlockedClues(PIVOT, [], early).hint).toBe("A change of plan.");
    expect(getUnlockedClues(PIVOT, ["AAAAA"], early).revealedLetter?.letter).toBe("P");
  });
});

describe("countCluesUsed", () => {
  it("is zero when the game ends before any clue could help", () => {
    expect(countCluesUsed(1, SCHEDULE)).toBe(0);
    expect(countCluesUsed(2, SCHEDULE)).toBe(0);
  });

  it("counts the hint once a guess is made after it unlocks", () => {
    expect(countCluesUsed(3, SCHEDULE)).toBe(1);
    expect(countCluesUsed(4, SCHEDULE)).toBe(1);
  });

  it("counts both clues once a guess is made after the letter unlocks", () => {
    expect(countCluesUsed(5, SCHEDULE)).toBe(2);
    expect(countCluesUsed(6, SCHEDULE)).toBe(2);
  });
});
