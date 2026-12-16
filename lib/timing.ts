import { ANIMATION } from "./config";

/** How long a scored row takes to finish flipping, last tile included. */
export function getRevealDurationMs(wordLength: number): number {
  return (wordLength - 1) * ANIMATION.revealStaggerMs + ANIMATION.revealMs;
}

/** When tile `index` of a winning row starts its bounce, counted from the guess. */
export function getBounceDelayMs(wordLength: number, index: number): number {
  return getRevealDurationMs(wordLength) + index * ANIMATION.bounceStaggerMs;
}

/**
 * How long to hold the result back after the final guess, so the player
 * sees the row flip (and bounce, on a win) before the modal covers it.
 */
export function getResultDelayMs(wordLength: number, won: boolean): number {
  const reveal = getRevealDurationMs(wordLength);
  const bounce = won ? (wordLength - 1) * ANIMATION.bounceStaggerMs + ANIMATION.bounceMs : 0;
  return reveal + bounce + ANIMATION.resultPauseMs;
}
