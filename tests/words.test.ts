import { describe, expect, it } from "vitest";
import { MAX_WORD_LENGTH, MIN_WORD_LENGTH } from "@/lib/config";
import { WORDS } from "@/lib/words";

const CATEGORIES = ["Startup", "Tech", "Culture"];

describe("word list", () => {
  it("has words to play", () => {
    expect(WORDS.length).toBeGreaterThan(0);
  });

  it("has no duplicates", () => {
    const seen = WORDS.map((entry) => entry.word);
    expect(new Set(seen).size).toBe(seen.length);
  });

  it("is roughly 40% Startup, 40% Tech and 20% Culture", () => {
    const share = (category: string) =>
      WORDS.filter((entry) => entry.category === category).length / WORDS.length;
    expect(share("Startup")).toBeCloseTo(0.4, 1);
    expect(share("Tech")).toBeCloseTo(0.4, 1);
    expect(share("Culture")).toBeCloseTo(0.2, 1);
  });

  describe.each(WORDS.map((entry) => [entry.word, entry] as const))("%s", (_name, entry) => {
    it("is uppercase letters only, within the allowed length", () => {
      expect(entry.word).toMatch(/^[A-Z]+$/);
      expect(entry.word.length).toBeGreaterThanOrEqual(MIN_WORD_LENGTH);
      expect(entry.word.length).toBeLessThanOrEqual(MAX_WORD_LENGTH);
    });

    it("has a known category", () => {
      expect(CATEGORIES).toContain(entry.category);
    });

    it("has a clue that does not give the word away", () => {
      expect(entry.clue.toUpperCase()).not.toContain(entry.word);
    });

    it("has every piece of copy filled in", () => {
      for (const text of [entry.clue, entry.whatItIs, entry.whyPeopleCare, entry.sayItLikeAPro]) {
        expect(text.trim().length).toBeGreaterThan(0);
      }
    });

    it("has a one-sentence pro line", () => {
      const sentenceEnds = entry.sayItLikeAPro.match(/[.?!](\s|$)/g) ?? [];
      expect(sentenceEnds).toHaveLength(1);
    });
  });
});
