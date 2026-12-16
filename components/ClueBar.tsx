import { CLUE_SCHEDULE } from "@/lib/config";
import type { Clues } from "@/lib/types";

type ClueBarProps = {
  clues: Clues;
  guessCount: number;
  isPlaying: boolean;
};

function guessesUntil(unlocksAfter: number, guessCount: number): string {
  const left = unlocksAfter - guessCount;
  return left === 1 ? "1 more guess" : `${left} more guesses`;
}

/** Shows the free clues, the unlocked ones, and what unlocks next. */
export function ClueBar({ clues, guessCount, isPlaying }: ClueBarProps) {
  const { hint, revealedLetter } = clues;

  const nextUnlock = !isPlaying
    ? null
    : hint === null
      ? `Clue unlocks in ${guessesUntil(CLUE_SCHEDULE.hintAfterGuess, guessCount)}`
      : guessCount < CLUE_SCHEDULE.letterAfterGuess
        ? `A letter unlocks in ${guessesUntil(CLUE_SCHEDULE.letterAfterGuess, guessCount)}`
        : null;

  return (
    <section aria-label="Clues" aria-live="polite" className="mx-auto w-full max-w-lg text-center">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold tracking-wide uppercase">
        <span className="rounded-full bg-accent/15 px-2.5 py-1 text-accent">{clues.category}</span>
        <span className="rounded-full bg-key px-2.5 py-1 text-ink/70">{clues.length} letters</span>
        {revealedLetter && (
          <span className="rounded-full bg-key px-2.5 py-1 text-ink/70">
            Letter {revealedLetter.index + 1} is{" "}
            <span className="font-mono text-ink">{revealedLetter.letter}</span>
          </span>
        )}
      </div>

      <p className="mt-2 min-h-10 text-sm leading-snug text-balance">
        {hint ? (
          <span className="text-ink">{hint}</span>
        ) : (
          <span className="text-ink/50">{nextUnlock}</span>
        )}
        {hint && nextUnlock && <span className="block text-xs text-ink/50">{nextUnlock}</span>}
      </p>
    </section>
  );
}
