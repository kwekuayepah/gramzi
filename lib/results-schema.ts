/**
 * The schema the server validates results with before saving them. Kept out
 * of lib/results.ts so the validation library is never sent to players.
 */
import { z } from "zod";
import { MAX_GUESSES, MAX_NUDGES } from "./config";
import type { GameResult } from "./results";

/**
 * The puzzle is today's or an earlier one, a win took 1 to 6 guesses, a loss
 * has no guess count, the clue count is 0 to 3, and no other fields are allowed.
 */
export function createResultSchema(todayPuzzle: number, maxGuesses: number = MAX_GUESSES) {
  return z
    .strictObject({
      puzzleNumber: z.int().min(1).max(todayPuzzle),
      won: z.boolean(),
      guesses: z.int().min(1).max(maxGuesses).nullable(),
      nudgesUsed: z.int().min(0).max(MAX_NUDGES),
    })
    .refine((result) => result.won === (result.guesses !== null), {
      message: "A win needs a guess count and a loss must not have one.",
    });
}

/** A checker for parseResults() in lib/results.ts, backed by the schema. */
export function createResultChecker(todayPuzzle: number, maxGuesses: number = MAX_GUESSES) {
  const schema = createResultSchema(todayPuzzle, maxGuesses);
  return (entry: unknown): entry is GameResult => schema.safeParse(entry).success;
}
