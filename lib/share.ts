import { GAME_NAME, MAX_GUESSES, SHARE_EMOJI, SITE_URL } from "./config";
import type { LetterState } from "./types";

type EmojiSet = Record<LetterState, string>;

function isWinningRow(row: LetterState[]): boolean {
  return row.length > 0 && row.every((state) => state === "correct");
}

function describeClues(cluesUsed: number): string {
  if (cluesUsed === 0) return "No clues used";
  return cluesUsed === 1 ? "1 clue used" : `${cluesUsed} clues used`;
}

/**
 * Builds the text people paste into chat, e.g.
 *
 *   Gramzi #12 3/6
 *   1 clue used
 *
 *   ⬛🟨⬛⬛⬛
 *   🟩🟩⬛🟨⬛
 *   🟩🟩🟩🟩🟩
 *
 *   https://gramzi.vercel.app
 */
export function buildShareText(
  puzzleNumber: number,
  results: LetterState[][],
  cluesUsed: number,
  maxGuesses: number = MAX_GUESSES,
  emoji: EmojiSet = SHARE_EMOJI,
): string {
  const won = results.length > 0 && isWinningRow(results[results.length - 1]);
  const score = won ? String(results.length) : "X";
  const grid = results
    .map((row) => row.map((state) => emoji[state]).join(""))
    .join("\n");

  return [
    `${GAME_NAME} #${puzzleNumber} ${score}/${maxGuesses}`,
    describeClues(cluesUsed),
    "",
    grid,
    "",
    SITE_URL,
  ].join("\n");
}
