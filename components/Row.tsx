import { getBounceDelayMs } from "@/lib/timing";
import type { LetterState, RevealedLetter } from "@/lib/types";
import { Tile } from "./Tile";

type RowProps = {
  length: number;
  /** The letters typed or guessed so far. Can be shorter than the row. */
  letters: string;
  /** Present once the guess has been submitted and scored. */
  result?: LetterState[];
  /** Clue letter to show faintly until the player types over it. */
  ghost?: RevealedLetter | null;
  /** Plays the "that guess isn't valid" shake. */
  shake?: boolean;
  /** Plays the winning hop after the tiles have flipped. */
  celebrate?: boolean;
};

export function Row({ length, letters, result, ghost, shake = false, celebrate = false }: RowProps) {
  return (
    <div
      className={`grid gap-1.5 ${shake ? "animate-shake" : ""}`}
      style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
    >
      {Array.from({ length }, (_, index) => {
        const typed = letters[index] ?? "";
        const showGhost = typed === "" && ghost?.index === index;
        return (
          <Tile
            key={index}
            index={index}
            letter={showGhost ? ghost.letter : typed}
            state={result?.[index]}
            ghost={showGhost}
            bounceDelayMs={celebrate ? getBounceDelayMs(length, index) : undefined}
          />
        );
      })}
    </div>
  );
}
