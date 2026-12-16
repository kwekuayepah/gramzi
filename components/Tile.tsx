import { ANIMATION } from "@/lib/config";
import type { LetterState } from "@/lib/types";

export type TileLook = LetterState | "empty" | "typed" | "ghost";

/** The semantic tile classes from app/globals.css. */
const LOOK_CLASSES: Record<TileLook, string> = {
  empty: "tile-empty",
  typed: "tile-typed animate-pop",
  ghost: "tile-ghost",
  correct: "tile-correct",
  present: "tile-present",
  absent: "tile-absent",
};

const LOOK_LABELS: Record<TileLook, (letter: string) => string> = {
  empty: () => "empty",
  typed: (letter) => letter,
  ghost: (letter) => `${letter}, revealed clue`,
  correct: (letter) => `${letter}, correct`,
  present: (letter) => `${letter}, in the word, wrong spot`,
  absent: (letter) => `${letter}, not in the word`,
};

type TileProps = {
  letter: string;
  look: TileLook;
  /** Position in the row. When set, the tile flips in, staggered by position. */
  revealIndex?: number;
  /** Set on a winning row: when this tile should hop, counted from the guess. */
  bounceDelayMs?: number;
};

/** Flip to show the colour; on a win, hop once the whole row has flipped. */
function revealAnimation(index: number, bounceDelayMs?: number): string {
  const flip = `reveal ${ANIMATION.revealMs}ms ease-out ${index * ANIMATION.revealStaggerMs}ms backwards`;
  if (bounceDelayMs === undefined) return flip;
  return `${flip}, tile-bounce ${ANIMATION.bounceMs}ms ease-in-out ${bounceDelayMs}ms`;
}

export function Tile({ letter, look, revealIndex, bounceDelayMs }: TileProps) {
  return (
    <div
      role="img"
      aria-label={LOOK_LABELS[look](letter)}
      style={
        revealIndex === undefined
          ? undefined
          : { animation: revealAnimation(revealIndex, bounceDelayMs) }
      }
      className={`tile ${LOOK_CLASSES[look]}`}
    >
      {letter}
    </div>
  );
}
