import { describe, expect, it, vi } from "vitest";
import { SHARE_EMOJI_HIGH_CONTRAST, SITE_URL } from "@/lib/config";
import { scoreGuess } from "@/lib/game";
import { buildShareText, deliverShare } from "@/lib/share";

function results(guesses: string[], answer: string) {
  return guesses.map((guess) => scoreGuess(guess, answer));
}

describe("buildShareText", () => {
  it("builds the header, clue line and emoji grid for a win", () => {
    const text = buildShareText(12, "Startup", results(["TAXIS", "PILOT", "PIVOT"], "PIVOT"), 1, 6);
    expect(text).toBe(
      [
        "Gramzi #12 · Startups · 3/6",
        "1 clue used",
        "",
        "🟨⬛⬛🟨⬛",
        "🟩🟩⬛🟩🟩",
        "🟩🟩🟩🟩🟩",
        "",
        "https://gramzi.vercel.app",
      ].join("\n"),
    );
  });

  it("shows X when the word was not found", () => {
    const text = buildShareText(7, "Startup", results(["AAAAA", "BBBBB"], "PIVOT"), 2, 2);
    expect(text.split("\n")[0]).toBe("Gramzi #7 · Startups · X/2");
  });

  it("names the day's category in the header", () => {
    const win = results(["PIVOT"], "PIVOT");
    expect(buildShareText(4, "Tech", win, 0).split("\n")[0]).toBe("Gramzi #4 · Tech · 1/6");
    expect(buildShareText(4, "Culture", win, 0).split("\n")[0]).toBe("Gramzi #4 · Work culture · 1/6");
  });

  it("words the clue count naturally", () => {
    const win = results(["PIVOT"], "PIVOT");
    expect(buildShareText(1, "Startup", win, 0).split("\n")[1]).toBe("No clues used");
    expect(buildShareText(1, "Startup", win, 1).split("\n")[1]).toBe("1 clue used");
    expect(buildShareText(1, "Startup", win, 2).split("\n")[1]).toBe("2 clues used");
  });

  it("adapts the grid width to the word length", () => {
    const text = buildShareText(3, "Startup", results(["MOAT"], "MOAT"), 0);
    expect(text.split("\n")[3]).toBe("🟩🟩🟩🟩");
  });

  it("can use the high-contrast emoji", () => {
    const text = buildShareText(12, "Startup", results(["TAXIS", "PIVOT"], "PIVOT"), 0, 6, SHARE_EMOJI_HIGH_CONTRAST);
    expect(text.split("\n").slice(3, 5)).toEqual(["🟦⬛⬛🟦⬛", "🟧🟧🟧🟧🟧"]);
  });

  it("ends with a blank line and then the link back to the game", () => {
    const lines = buildShareText(1, "Startup", results(["AAAAA", "PIVOT"], "PIVOT"), 0).split("\n");
    expect(lines.slice(-2)).toEqual(["", SITE_URL]);
    expect(lines).toEqual([
      "Gramzi #1 · Startups · 2/6",
      "No clues used",
      "",
      "⬛⬛⬛⬛⬛",
      "🟩🟩🟩🟩🟩",
      "",
      "https://gramzi.vercel.app",
    ]);
  });

  it("never leaks the letters", () => {
    const text = buildShareText(12, "Startup", results(["TAXIS", "PIVOT"], "PIVOT"), 0);
    expect(text).not.toMatch(/PIVOT|TAXIS/);
  });
});

describe("deliverShare", () => {
  const abort = Object.assign(new Error("cancelled"), { name: "AbortError" });

  it("uses the native share sheet when there is one", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const copy = vi.fn().mockResolvedValue(undefined);
    expect(await deliverShare("result", { share, copy })).toBe("shared");
    expect(share).toHaveBeenCalledWith({ text: "result" });
    expect(copy).not.toHaveBeenCalled();
  });

  it("does nothing more when the player cancels the share sheet", async () => {
    const share = vi.fn().mockRejectedValue(abort);
    const copy = vi.fn().mockResolvedValue(undefined);
    expect(await deliverShare("result", { share, copy })).toBe("cancelled");
    expect(copy).not.toHaveBeenCalled();
  });

  it("falls back to the clipboard when the share sheet fails", async () => {
    const share = vi.fn().mockRejectedValue(new Error("not allowed"));
    const copy = vi.fn().mockResolvedValue(undefined);
    expect(await deliverShare("result", { share, copy })).toBe("copied");
    expect(copy).toHaveBeenCalledWith("result");
  });

  it("copies to the clipboard when there is no share sheet", async () => {
    const copy = vi.fn().mockResolvedValue(undefined);
    expect(await deliverShare("result", { copy })).toBe("copied");
  });

  it("reports failure when the clipboard is blocked or missing", async () => {
    const copy = vi.fn().mockRejectedValue(new Error("blocked"));
    expect(await deliverShare("result", { copy })).toBe("failed");
    expect(await deliverShare("result", {})).toBe("failed");
  });

  it("reports failure when both the share sheet and the clipboard fail", async () => {
    const share = vi.fn().mockRejectedValue(new Error("not allowed"));
    const copy = vi.fn().mockRejectedValue(new Error("blocked"));
    expect(await deliverShare("result", { share, copy })).toBe("failed");
  });
});
