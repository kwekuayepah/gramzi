import { getBounceDelayMs } from "@/lib/timing";
import type { LetterState, RevealedLetter } from "@/lib/types";
import { Tile, type TileLook } from "./Tile";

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
  /** Set to false to show a scored row without the flip (a restored row, or an example). */
  animate?: boolean;
};

export function Row({
  length,
  letters,
  result,
  ghost,
  shake = false,
  celebrate = false,
  animate = true,
}: RowProps) {
  return (
    <div
      className={`tile-row ${shake ? "animate-shake" : ""}`}
      style={{ "--cols": length } as React.CSSProperties}
    >
      {Array.from({ length }, (_, index) => {
        const typed = letters[index] ?? "";
        const showGhost = typed === "" && ghost?.index === index;
        const look: TileLook = result?.[index] ?? (showGhost ? "ghost" : typed ? "typed" : "empty");
        return (
          <Tile
            key={index}
            letter={showGhost ? ghost.letter : typed}
            look={look}
            revealIndex={result && animate ? index : undefined}
            bounceDelayMs={celebrate ? getBounceDelayMs(length, index) : undefined}
          />
        );
      })}
    </div>
  );
}
