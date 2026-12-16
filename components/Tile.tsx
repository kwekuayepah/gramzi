import type { LetterState } from "@/lib/types";

/** Gap between one tile starting its flip and the next, in milliseconds. */
const REVEAL_STAGGER_MS = 110;

const STATE_CLASSES: Record<LetterState, string> = {
  correct: "bg-correct border-correct text-on-tile",
  present: "bg-present border-present text-on-tile",
  absent: "bg-absent border-absent text-on-tile",
};

const STATE_LABELS: Record<LetterState, string> = {
  correct: "correct",
  present: "in the word, wrong spot",
  absent: "not in the word",
};

type TileProps = {
  letter: string;
  /** Set once the row has been scored. */
  state?: LetterState;
  /** A clue letter shown faintly in a tile the player has not filled yet. */
  ghost?: boolean;
  /** Position in the row, used to stagger the reveal. */
  index: number;
};

export function Tile({ letter, state, ghost = false, index }: TileProps) {
  const filled = letter !== "" && !ghost;
  const look = state
    ? `${STATE_CLASSES[state]} animate-reveal`
    : filled
      ? "border-ink/50 text-ink animate-pop"
      : ghost
        ? "border-line border-dashed text-ink/35"
        : "border-line text-ink";

  const label = state
    ? `${letter}, ${STATE_LABELS[state]}`
    : ghost
      ? `${letter}, revealed clue`
      : letter || "empty";

  return (
    <div
      role="img"
      aria-label={label}
      style={state ? { animationDelay: `${index * REVEAL_STAGGER_MS}ms` } : undefined}
      className={`flex aspect-square w-full items-center justify-center rounded-md border-2 font-mono text-[clamp(1.1rem,5.5vw,1.9rem)] font-bold uppercase leading-none select-none ${look}`}
    >
      {letter}
    </div>
  );
}
