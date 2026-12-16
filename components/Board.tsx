import type { LetterState, RevealedLetter } from "@/lib/types";
import { Row } from "./Row";

/** Widest a single tile is allowed to grow, in rem. */
const MAX_TILE_REM = 3.75;

type BoardProps = {
  wordLength: number;
  maxGuesses: number;
  guesses: string[];
  results: LetterState[][];
  currentGuess: string;
  isPlaying: boolean;
  revealedLetter: RevealedLetter | null;
  /** Goes up by one each time a guess is rejected, to replay the shake. */
  rejectedCount: number;
  /** True when the player has just solved it: the last row does a victory hop. */
  celebrate: boolean;
};

export function Board({
  wordLength,
  maxGuesses,
  guesses,
  results,
  currentGuess,
  isPlaying,
  revealedLetter,
  rejectedCount,
  celebrate,
}: BoardProps) {
  return (
    <div
      className="mx-auto grid w-full gap-1.5"
      style={{ maxWidth: `${wordLength * MAX_TILE_REM}rem` }}
      aria-label="Game board"
    >
      {Array.from({ length: maxGuesses }, (_, rowIndex) => {
        if (rowIndex < guesses.length) {
          return (
            <Row
              key={rowIndex}
              length={wordLength}
              letters={guesses[rowIndex]}
              result={results[rowIndex]}
              celebrate={celebrate && rowIndex === guesses.length - 1}
            />
          );
        }

        const isActive = isPlaying && rowIndex === guesses.length;
        if (!isActive) return <Row key={rowIndex} length={wordLength} letters="" />;

        return (
          <Row
            // A new key restarts the shake animation on every rejected guess.
            key={`active-${rejectedCount}`}
            length={wordLength}
            letters={currentGuess}
            ghost={revealedLetter}
            shake={rejectedCount > 0}
          />
        );
      })}
    </div>
  );
}
