import { EPOCH_DATE } from "./config";
import type { Word } from "./types";
import { WORDS } from "./words";

const MS_PER_DAY = 86_400_000;

function utcDayIndex(date: Date): number {
  return Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / MS_PER_DAY,
  );
}

/** Puzzle #1 is the epoch day; the number goes up by one each UTC midnight. */
export function getPuzzleNumber(date: Date, epochDate: string = EPOCH_DATE): number {
  const epoch = new Date(`${epochDate}T00:00:00Z`);
  return utcDayIndex(date) - utcDayIndex(epoch) + 1;
}

/** The list order is the schedule. It wraps around when the list runs out. */
export function getWordForPuzzle(puzzleNumber: number, words: readonly Word[] = WORDS): Word {
  const index = (((puzzleNumber - 1) % words.length) + words.length) % words.length;
  return words[index];
}

export function getDailyWord(
  date: Date,
  words: readonly Word[] = WORDS,
  epochDate: string = EPOCH_DATE,
): Word {
  return getWordForPuzzle(getPuzzleNumber(date, epochDate), words);
}
