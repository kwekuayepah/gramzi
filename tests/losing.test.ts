import { describe, expect, it } from "vitest";
import { countCluesUsed } from "@/lib/clues";
import { MAX_GUESSES, SITE_URL } from "@/lib/config";
import { getGameStatus, scoreGuess } from "@/lib/game";
import { getResultHeadline, getResultSummary } from "@/lib/result";
import { buildShareText } from "@/lib/share";
import { createEmptyStats, getCurrentStreak, getWinPercent, recordResult } from "@/lib/stats";

/**
 * The losing path, end to end through the game logic: six wrong guesses
 * against PIVOT, played the way hooks/useGame.ts plays them.
 */
const ANSWER = "PIVOT";
const PUZZLE = 7;
const WRONG_GUESSES = ["AAAAA", "BBBBB", "TAXIS", "DDDDD", "EEEEE", "PIVOX"];

function play(guesses: string[]) {
  const status = getGameStatus(guesses, ANSWER, MAX_GUESSES);
  const results = guesses.map((guess) => scoreGuess(guess, ANSWER));
  return { status, results };
}

describe("losing a game", () => {
  it("uses exactly the allowed number of guesses", () => {
    expect(WRONG_GUESSES).toHaveLength(MAX_GUESSES);
    expect(WRONG_GUESSES).not.toContain(ANSWER);
  });

  it("is still going after five wrong guesses", () => {
    expect(play(WRONG_GUESSES.slice(0, 5)).status).toBe("playing");
  });

  it("ends as lost on the sixth wrong guess", () => {
    expect(play(WRONG_GUESSES).status).toBe("lost");
  });

  it("does not end as lost if the sixth guess is right", () => {
    expect(play([...WRONG_GUESSES.slice(0, 5), ANSWER]).status).toBe("won");
  });

  it("shows the answer on the result card", () => {
    expect(getResultHeadline("lost")).toBe("Next one's yours.");
    expect(getResultSummary("lost", ANSWER, MAX_GUESSES)).toBe("The word was PIVOT.");
  });

  it("does not reveal the answer while the game is still going", () => {
    expect(getResultSummary("playing", ANSWER, 3)).toBeNull();
  });

  it('scores the share text "X/6"', () => {
    const { results } = play(WRONG_GUESSES);
    const text = buildShareText(PUZZLE, "Startup", results, countCluesUsed(WRONG_GUESSES.length));
    const lines = text.split("\n");

    expect(lines[0]).toBe("Gramzi #7 · Startups · X/6");
    expect(lines[1]).toBe("2 clues used");
    // Six rows of emoji, none of them all green.
    expect(lines.slice(3, 9)).toHaveLength(6);
    expect(lines.slice(3, 9)).not.toContain("🟩🟩🟩🟩🟩");
    expect(lines[8]).toBe("🟩🟩🟩🟩⬛");
    expect(lines.at(-1)).toBe(SITE_URL);
    expect(text).not.toContain(ANSWER);
  });

  it("adds one to played and resets the streak to 0", () => {
    // A two-day streak going into the losing day.
    let stats = createEmptyStats(MAX_GUESSES);
    stats = recordResult(stats, PUZZLE - 2, true, 3);
    stats = recordResult(stats, PUZZLE - 1, true, 4);
    expect(getCurrentStreak(stats, PUZZLE)).toBe(2);

    const after = recordResult(stats, PUZZLE, false, MAX_GUESSES);

    expect(after.played).toBe(stats.played + 1);
    expect(after.wins).toBe(stats.wins);
    expect(after.currentStreak).toBe(0);
    expect(getCurrentStreak(after, PUZZLE)).toBe(0);
    expect(after.maxStreak).toBe(2);
    expect(after.distribution).toEqual(stats.distribution);
    expect(after.lastCompletedPuzzle).toBe(PUZZLE);
    expect(getWinPercent(after)).toBe(67);
  });

  it("counts the loss only once, even if recorded again after a refresh", () => {
    const once = recordResult(createEmptyStats(MAX_GUESSES), PUZZLE, false, MAX_GUESSES);
    expect(recordResult(once, PUZZLE, false, MAX_GUESSES)).toBe(once);
    expect(once.played).toBe(1);
  });

  it("starts a fresh streak with the next win", () => {
    const lost = recordResult(createEmptyStats(MAX_GUESSES), PUZZLE, false, MAX_GUESSES);
    const won = recordResult(lost, PUZZLE + 1, true, 2);
    expect(won.currentStreak).toBe(1);
    expect(won.played).toBe(2);
  });
});
