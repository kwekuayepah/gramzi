import { GAME_NAME, MAX_GUESSES, SHARE_EMOJI, SITE_URL } from "./config";
import { getCategoryTitle } from "./clues";
import type { Category, LetterState } from "./types";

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
 *   Gramzi #12 · Startups · 3/6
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
  category: Category,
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
    `${GAME_NAME} #${puzzleNumber} · ${getCategoryTitle(category)} · ${score}/${maxGuesses}`,
    describeClues(cluesUsed),
    "",
    grid,
    "",
    SITE_URL,
  ].join("\n");
}

/** The browser features sharing can use. Passed in so this stays testable. */
export type ShareChannels = {
  /** The device's native share sheet (navigator.share), where it exists. */
  share?: (data: { text: string }) => Promise<void>;
  /** Copy to the clipboard (navigator.clipboard.writeText). */
  copy?: (text: string) => Promise<void>;
};

/**
 * - shared:    handed to the native share sheet
 * - cancelled: the player closed the share sheet without sharing
 * - copied:    put on the clipboard
 * - failed:    neither worked; show the text for manual copying
 */
export type ShareOutcome = "shared" | "cancelled" | "copied" | "failed";

function isCancellation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "name" in error && error.name === "AbortError";
}

/**
 * Shares the result the best way the device allows: the native share sheet
 * first, then the clipboard. A cancelled share sheet is respected, not
 * treated as a failure. Never throws.
 */
export async function deliverShare(text: string, channels: ShareChannels): Promise<ShareOutcome> {
  if (channels.share) {
    try {
      await channels.share({ text });
      return "shared";
    } catch (error) {
      if (isCancellation(error)) return "cancelled";
      // Any other failure: fall through to the clipboard.
    }
  }

  if (channels.copy) {
    try {
      await channels.copy(text);
      return "copied";
    } catch {
      // Fall through to the manual fallback.
    }
  }

  return "failed";
}
