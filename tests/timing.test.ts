import { describe, expect, it } from "vitest";
import { ANIMATION } from "@/lib/config";
import { getBounceDelayMs, getRevealDurationMs, getResultDelayMs } from "@/lib/timing";

const { revealMs, revealStaggerMs, bounceMs, bounceStaggerMs, resultPauseMs } = ANIMATION;

describe("getRevealDurationMs", () => {
  it("is one flip for a single tile", () => {
    expect(getRevealDurationMs(1)).toBe(revealMs);
  });

  it("adds one stagger per extra tile", () => {
    expect(getRevealDurationMs(5)).toBe(4 * revealStaggerMs + revealMs);
    expect(getRevealDurationMs(8)).toBeGreaterThan(getRevealDurationMs(4));
  });
});

describe("getBounceDelayMs", () => {
  it("starts the first bounce only once the whole row has flipped", () => {
    expect(getBounceDelayMs(5, 0)).toBe(getRevealDurationMs(5));
  });

  it("staggers the bounce left to right", () => {
    expect(getBounceDelayMs(5, 3) - getBounceDelayMs(5, 2)).toBe(bounceStaggerMs);
  });
});

describe("getResultDelayMs", () => {
  it("waits for the flip and a short pause on a loss", () => {
    expect(getResultDelayMs(5, false)).toBe(getRevealDurationMs(5) + resultPauseMs);
  });

  it("also waits for the last tile to finish bouncing on a win", () => {
    const lastBounceEnds = getBounceDelayMs(5, 4) + bounceMs;
    expect(getResultDelayMs(5, true)).toBe(lastBounceEnds + resultPauseMs);
  });
});
