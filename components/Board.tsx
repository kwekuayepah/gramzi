import type { LetterState, RevealedLetter } from "@/lib/types";
import { Row } from "./Row";

type BoardProps = {
  wordLength: number;
  maxGuesses: number;
  guesses: string[];
  /** Rows before this index were restored from a saved game and do not flip. */
  restoredGuessCount: number;
  results: LetterState[][];
  currentGuess: string;
  isPlaying: boolean;
  revealedLetter: RevealedLetter | null;
  /** Goes up by one each time a guess is rejected, to replay the shake. */
  rejectedCount: number;
  /** True when the player has just solved it: the last row does a victory hop. */
  celebrate: boolean;
};

/**
 * The grid of guesses. It fills whatever space its parent leaves and picks
 * the largest tile that fits; the sizing rules are the `board` class in
 * app/globals.css.
 */
export function Board({
  wordLength,
  maxGuesses,
  guesses,
  restoredGuessCount,
  results,
  currentGuess,
  isPlaying,
  revealedLetter,
  rejectedCount,
  celebrate,
}: BoardProps) {
  return (
    <div className="board-area flex min-h-0 flex-1 items-center">
      <div
        className="board"
        style={{ "--cols": wordLength, "--rows": maxGuesses } as React.CSSProperties}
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
                animate={rowIndex >= restoredGuessCount}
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
    </div>
  );
}
