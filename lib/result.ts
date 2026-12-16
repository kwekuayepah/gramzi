import { MAX_GUESSES } from "./config";
import type { GameStatus } from "./types";

const HEADLINES: Record<GameStatus, string> = {
  playing: "Your stats",
  won: "Nailed it.",
  lost: "Next one's yours.",
};

/** The title of the result card. */
export function getResultHeadline(status: GameStatus): string {
  return HEADLINES[status];
}

/**
 * The line under the title: how the game went. A loss always names the
 * answer, so nobody is left wondering. Null while the game is still going.
 */
export function getResultSummary(
  status: GameStatus,
  answer: string,
  guessCount: number,
  maxGuesses: number = MAX_GUESSES,
): string | null {
  if (status === "won") return `Solved in ${guessCount} of ${maxGuesses}.`;
  if (status === "lost") return `The word was ${answer}.`;
  return null;
}
