import { getCategoryTitle } from "@/lib/clues";
import { CLUE_SCHEDULE } from "@/lib/config";
import type { Clues } from "@/lib/types";
import { TextLink } from "./Button";

type ClueBarProps = {
  puzzleNumber: number;
  clues: Clues;
  guessCount: number;
  isPlaying: boolean;
  /** Replaces the clue line when there is something the player must fix. */
  error?: string | null;
  /** Shown once the game is over, in place of the nudge. */
  outcome?: string | null;
  onHowToPlay: () => void;
};

function guessesUntil(unlocksAfter: number, guessCount: number): string {
  const left = unlocksAfter - guessCount;
  return left === 1 ? "1 more guess" : `${left} more guesses`;
}

/** What unlocks next, in the game's voice. Null once nothing is left to unlock. */
function getNudge(clues: Clues, guessCount: number): string | null {
  if (clues.hint === null) {
    // Before the first guess the screen belongs to the day's theme.
    if (guessCount === 0) return null;
    return `Need a nudge? A clue unlocks in ${guessesUntil(CLUE_SCHEDULE.hintAfterGuess, guessCount)}.`;
  }
  if (guessCount < CLUE_SCHEDULE.letterAfterGuess) {
    return `A letter unlocks in ${guessesUntil(CLUE_SCHEDULE.letterAfterGuess, guessCount)}.`;
  }
  return null;
}

/** What today's word is about, the facts you start with, and what unlocks next. */
export function ClueBar({
  puzzleNumber,
  clues,
  guessCount,
  isPlaying,
  error,
  outcome,
  onHowToPlay,
}: ClueBarProps) {
  const { hint, revealedLetter } = clues;
  const facts = [`No. ${puzzleNumber}`, `${clues.length} letters`];
  if (revealedLetter) facts.push(`Letter ${revealedLetter.index + 1} is ${revealedLetter.letter}`);

  const nudge = isPlaying ? getNudge(clues, guessCount) : outcome;

  return (
    <section aria-label="Clues" className="py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-caption text-muted">Today&apos;s word is about</p>
          <h2 className="font-display text-h1">{getCategoryTitle(clues.category)}</h2>
        </div>
        <TextLink onClick={onHowToPlay} className="shrink-0">
          How to play
        </TextLink>
      </div>
      <p className="mt-1 text-caption text-muted">{facts.join(" · ")}</p>

      <div aria-live="polite" className="mt-2 min-h-12 text-small text-balance">
        {error ? (
          <p className="text-error">{error}</p>
        ) : (
          <>
            {hint && <p>{hint}</p>}
            {nudge && <p className="text-muted">{nudge}</p>}
          </>
        )}
      </div>
    </section>
  );
}
