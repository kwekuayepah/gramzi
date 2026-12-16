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
    return `Need a nudge? A clue unlocks in ${guessesUntil(CLUE_SCHEDULE.hintAfterGuess, guessCount)}.`;
  }
  if (guessCount < CLUE_SCHEDULE.letterAfterGuess) {
    return `A letter unlocks in ${guessesUntil(CLUE_SCHEDULE.letterAfterGuess, guessCount)}.`;
  }
  return null;
}

/** The facts you start with, the clues you have unlocked, and what unlocks next. */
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
  const facts = [`No. ${puzzleNumber}`, clues.category, `${clues.length} letters`];
  if (revealedLetter) facts.push(`Letter ${revealedLetter.index + 1} is ${revealedLetter.letter}`);

  const nudge = isPlaying ? getNudge(clues, guessCount) : outcome;

  return (
    <section aria-label="Clues" className="py-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-caption text-muted">{facts.join(" · ")}</p>
        <TextLink onClick={onHowToPlay} className="shrink-0">
          How to play
        </TextLink>
      </div>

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
