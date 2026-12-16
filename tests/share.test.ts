import { describe, expect, it } from "vitest";
import { SHARE_EMOJI_HIGH_CONTRAST } from "@/lib/config";
import { scoreGuess } from "@/lib/game";
import { buildShareText } from "@/lib/share";

function results(guesses: string[], answer: string) {
  return guesses.map((guess) => scoreGuess(guess, answer));
}

describe("buildShareText", () => {
  it("builds the header, clue line and emoji grid for a win", () => {
    const text = buildShareText(12, results(["TAXIS", "PILOT", "PIVOT"], "PIVOT"), 1, 6);
    expect(text).toBe(
      ["Gramzi #12 3/6", "1 clue used", "", "🟨⬛⬛🟨⬛", "🟩🟩⬛🟩🟩", "🟩🟩🟩🟩🟩"].join("\n"),
    );
  });

  it("shows X when the word was not found", () => {
    const text = buildShareText(7, results(["AAAAA", "BBBBB"], "PIVOT"), 2, 2);
    expect(text.split("\n")[0]).toBe("Gramzi #7 X/2");
  });

  it("words the clue count naturally", () => {
    const win = results(["PIVOT"], "PIVOT");
    expect(buildShareText(1, win, 0).split("\n")[1]).toBe("No clues used");
    expect(buildShareText(1, win, 1).split("\n")[1]).toBe("1 clue used");
    expect(buildShareText(1, win, 2).split("\n")[1]).toBe("2 clues used");
  });

  it("adapts the grid width to the word length", () => {
    const text = buildShareText(3, results(["MOAT"], "MOAT"), 0);
    expect(text.split("\n")[3]).toBe("🟩🟩🟩🟩");
  });

  it("can use the high-contrast emoji", () => {
    const text = buildShareText(12, results(["TAXIS", "PIVOT"], "PIVOT"), 0, 6, SHARE_EMOJI_HIGH_CONTRAST);
    expect(text.split("\n").slice(3)).toEqual(["🟦⬛⬛🟦⬛", "🟧🟧🟧🟧🟧"]);
  });

  it("never leaks the letters", () => {
    const text = buildShareText(12, results(["TAXIS", "PIVOT"], "PIVOT"), 0);
    expect(text).not.toMatch(/PIVOT|TAXIS/);
  });
});
