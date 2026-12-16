import { describe, expect, it } from "vitest";
import {
  getGameStatus,
  getKeyboardState,
  isValidGuess,
  mergeKeyboardState,
  normalizeGuess,
  scoreGuess,
} from "@/lib/game";
import type { LetterState } from "@/lib/types";

/** Shorthand: "gy-" => correct, present, absent. */
function states(pattern: string): LetterState[] {
  const map: Record<string, LetterState> = { g: "correct", y: "present", "-": "absent" };
  return pattern.split("").map((char) => map[char]);
}

describe("scoreGuess", () => {
  it("marks every letter correct for an exact match", () => {
    expect(scoreGuess("PIVOT", "PIVOT")).toEqual(states("ggggg"));
  });

  it("marks every letter absent when nothing matches", () => {
    expect(scoreGuess("MUDDY", "PIVOT")).toEqual(states("-----"));
  });

  it("marks letters in the wrong spot as present", () => {
    expect(scoreGuess("TOPIV", "PIVOT")).toEqual(states("yyyyy"));
  });

  it("gives one yellow when the guess repeats a letter the answer has once", () => {
    // CHURN has one U; the second U in the guess gets nothing.
    expect(scoreGuess("UUXXX", "CHURN")).toEqual(states("y----"));
  });

  it("prefers green over yellow for a repeated letter", () => {
    // The U in position 3 is green, so the earlier U is not also yellow.
    expect(scoreGuess("UXUXX", "CHURN")).toEqual(states("--g--"));
  });

  it("handles an answer with repeated letters (SEEDS)", () => {
    expect(scoreGuess("EERIE", "SEEDS")).toEqual(states("yg---"));
    expect(scoreGuess("SASSY", "SEEDS")).toEqual(states("g-y--"));
    expect(scoreGuess("GEESE", "SEEDS")).toEqual(states("-ggy-"));
    expect(scoreGuess("DEEDS", "SEEDS")).toEqual(states("-gggg"));
  });

  it("works for the shortest and longest word lengths", () => {
    expect(scoreGuess("MATE", "MOAT")).toEqual(states("gyy-"));
    expect(scoreGuess("BACKROLL", "ROLLBACK")).toEqual(states("yyyyyyyy"));
  });
});

describe("isValidGuess", () => {
  it("accepts any letters of the right length", () => {
    expect(isValidGuess("ZZZZZ", 5)).toBe(true);
  });

  it("rejects the wrong length", () => {
    expect(isValidGuess("ZZZZ", 5)).toBe(false);
    expect(isValidGuess("ZZZZZZ", 5)).toBe(false);
  });

  it("rejects anything that is not an uppercase letter", () => {
    expect(isValidGuess("ZZ1ZZ", 5)).toBe(false);
    expect(isValidGuess("ZZ ZZ", 5)).toBe(false);
    expect(isValidGuess("zzzzz", 5)).toBe(false);
    expect(isValidGuess("", 0)).toBe(false);
  });
});

describe("normalizeGuess", () => {
  it("trims and uppercases", () => {
    expect(normalizeGuess("  pivot ")).toBe("PIVOT");
  });
});

describe("mergeKeyboardState", () => {
  it("records the state of each guessed letter", () => {
    expect(mergeKeyboardState({}, "PXI", states("g-y"))).toEqual({
      P: "correct",
      X: "absent",
      I: "present",
    });
  });

  it("upgrades a key but never downgrades it", () => {
    const afterUpgrade = mergeKeyboardState({ P: "present" }, "P", states("g"));
    expect(afterUpgrade.P).toBe("correct");

    const afterWorseGuess = mergeKeyboardState({ P: "correct" }, "P", states("y"));
    expect(afterWorseGuess.P).toBe("correct");
  });

  it("keeps the best state when a letter appears twice in one guess", () => {
    expect(mergeKeyboardState({}, "UU", states("y-")).U).toBe("present");
  });

  it("does not mutate the previous state", () => {
    const previous = { P: "present" } as const;
    mergeKeyboardState(previous, "P", states("g"));
    expect(previous.P).toBe("present");
  });
});

describe("getKeyboardState", () => {
  it("combines every guess", () => {
    expect(getKeyboardState(["TOPIC", "PIVOT"], "PIVOT")).toEqual({
      T: "correct",
      O: "correct",
      P: "correct",
      I: "correct",
      V: "correct",
      C: "absent",
    });
  });
});

describe("getGameStatus", () => {
  it("is playing while guesses remain", () => {
    expect(getGameStatus([], "PIVOT", 6)).toBe("playing");
    expect(getGameStatus(["AAAAA"], "PIVOT", 6)).toBe("playing");
  });

  it("is won once the answer is guessed, even on the last try", () => {
    expect(getGameStatus(["PIVOT"], "PIVOT", 6)).toBe("won");
    expect(getGameStatus(["AAAAA", "PIVOT"], "PIVOT", 2)).toBe("won");
  });

  it("is lost when the guesses run out", () => {
    expect(getGameStatus(["AAAAA", "BBBBB"], "PIVOT", 2)).toBe("lost");
  });
});
