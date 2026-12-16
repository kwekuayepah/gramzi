import { CLUE_SCHEDULE } from "./config";
import type { Category, Clues, RevealedLetter, Word } from "./types";

/** How each category is named to the player: "Today's word is about Startups". */
const CATEGORY_TITLES: Record<Category, string> = {
  Startup: "Startups",
  Tech: "Tech",
  Culture: "Work culture",
};

export function getCategoryTitle(category: Category): string {
  return CATEGORY_TITLES[category];
}

type Schedule = { hintAfterGuess: number; letterAfterGuess: number };

/**
 * Picks the leftmost position the player had not yet got right when the
 * reveal unlocked. Only the guesses made up to that point are considered,
 * so the revealed letter never changes once it has been shown.
 */
function pickRevealedLetter(answer: string, guessesAtUnlock: string[]): RevealedLetter | null {
  for (let index = 0; index < answer.length; index++) {
    const alreadyFound = guessesAtUnlock.some((guess) => guess[index] === answer[index]);
    if (!alreadyFound) return { index, letter: answer[index] };
  }
  return null;
}

/** Length and category are free; the hint and the letter unlock on the schedule. */
export function getUnlockedClues(
  word: Word,
  guesses: string[],
  schedule: Schedule = CLUE_SCHEDULE,
): Clues {
  const hintUnlocked = guesses.length >= schedule.hintAfterGuess;
  const letterUnlocked = guesses.length >= schedule.letterAfterGuess;

  return {
    length: word.word.length,
    category: word.category,
    hint: hintUnlocked ? word.clue : null,
    revealedLetter: letterUnlocked
      ? pickRevealedLetter(word.word, guesses.slice(0, schedule.letterAfterGuess))
      : null,
  };
}

/**
 * How many unlockable clues the player actually got to use.
 * A clue only counts if at least one more guess was made after it unlocked,
 * so winning on the very guess that unlocks a clue does not count it.
 */
export function countCluesUsed(guessCount: number, schedule: Schedule = CLUE_SCHEDULE): number {
  return [schedule.hintAfterGuess, schedule.letterAfterGuess].filter(
    (unlocksAfter) => guessCount > unlocksAfter,
  ).length;
}
