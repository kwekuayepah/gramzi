"use client";

import { useState } from "react";
import { countCluesUsed } from "@/lib/clues";
import { MAX_GUESSES } from "@/lib/config";
import { buildShareText } from "@/lib/share";
import { getBrowserStorage, hasSeenHelp, markHelpSeen } from "@/lib/storage";
import { getResultDelayMs } from "@/lib/timing";
import { useGame } from "@/hooks/useGame";
import { usePuzzleNumber } from "@/hooks/usePuzzleNumber";
import { Board } from "./Board";
import { ClueBar } from "./ClueBar";
import { HowToPlayModal } from "./HowToPlayModal";
import { Keyboard } from "./Keyboard";
import { LogoWordmark } from "./LogoWordmark";
import { ResultModal } from "./ResultModal";

/** Tile size of the wordmark in the header, in pixels. */
const HEADER_TILE_PX = 26;

/** Works out which puzzle it is, then hands over to the game for that day. */
export function Game() {
  const puzzleNumber = usePuzzleNumber();

  if (puzzleNumber === null) {
    return (
      <Shell>
        <p className="m-auto text-sm text-ink/50">Fetching today&apos;s word…</p>
      </Shell>
    );
  }

  // The key gives every day its own fresh state, including at midnight UTC.
  return <DailyGame key={puzzleNumber} puzzleNumber={puzzleNumber} />;
}

function DailyGame({ puzzleNumber }: { puzzleNumber: number }) {
  // null = follow the game (open once it ends); true/false = the player's choice.
  const [modalChoice, setModalChoice] = useState<boolean | null>(null);
  // First-time visitors get the rules. Safe to read storage here: this
  // component is only ever mounted in the browser.
  const [helpOpen, setHelpOpen] = useState(() => !hasSeenHelp(getBrowserStorage()));
  const game = useGame(puzzleNumber, modalChoice === true || helpOpen);

  function closeHelp() {
    markHelpSeen(getBrowserStorage());
    setHelpOpen(false);
  }

  const isPlaying = game.status === "playing";
  const resultOpen = !helpOpen && (modalChoice ?? !isPlaying);
  const wordLength = game.word.word.length;

  const statusLine = game.showLengthHint
    ? `Needs ${wordLength} letters. Any letters will do.`
    : game.status === "lost"
      ? `The word was ${game.word.word}.`
      : "";

  return (
    <Shell
      puzzleNumber={puzzleNumber}
      action={
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            aria-label="How to play"
            className="size-9 rounded-full bg-key text-sm font-bold hover:bg-line"
          >
            ?
          </button>
          <button
            type="button"
            onClick={() => setModalChoice(true)}
            className="h-9 rounded-full bg-key px-3 text-sm font-semibold hover:bg-line"
          >
            {isPlaying ? "Stats" : "Results"}
          </button>
        </div>
      }
    >
      <ClueBar clues={game.clues} guessCount={game.guesses.length} isPlaying={isPlaying} />

      <div className="flex flex-1 flex-col justify-center py-1 sm:py-3">
        <Board
          wordLength={wordLength}
          maxGuesses={MAX_GUESSES}
          guesses={game.guesses}
          results={game.results}
          currentGuess={game.currentGuess}
          isPlaying={isPlaying}
          revealedLetter={game.clues.revealedLetter}
          rejectedCount={game.rejectedCount}
          celebrate={game.finishedJustNow && game.status === "won"}
        />
        <p role="status" className="mt-2 min-h-5 text-center text-sm font-medium text-ink/70">
          {statusLine}
        </p>
      </div>

      <Keyboard
        keyboardState={game.keyboardState}
        onLetter={game.addLetter}
        onEnter={game.submitGuess}
        onBackspace={game.removeLetter}
      />

      {helpOpen && <HowToPlayModal onClose={closeHelp} />}

      {resultOpen && (
        <ResultModal
          status={game.status}
          word={game.word}
          puzzleNumber={puzzleNumber}
          guessCount={game.guesses.length}
          stats={game.stats}
          shareText={buildShareText(puzzleNumber, game.results, countCluesUsed(game.guesses.length))}
          // Only hold back the modal that opens by itself right after the last guess.
          delayMs={
            game.finishedJustNow && modalChoice === null
              ? getResultDelayMs(wordLength, game.status === "won")
              : 0
          }
          // Mid-game, go back to following the game so the result still opens
          // by itself at the end. Once it is over, closed means closed.
          onClose={() => setModalChoice(isPlaying ? null : false)}
        />
      )}
    </Shell>
  );
}

type ShellProps = {
  puzzleNumber?: number;
  action?: React.ReactNode;
  children: React.ReactNode;
};

/** The page frame. Rendered on the server too, so it must not depend on the date. */
function Shell({ puzzleNumber, action, children }: ShellProps) {
  return (
    <div className="mx-auto flex h-dvh w-full max-w-xl flex-col px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <header className="mb-3 flex items-center justify-between border-b border-line pb-3">
        <div>
          <h1>
            <LogoWordmark size={HEADER_TILE_PX} />
          </h1>
          <p className="mt-1.5 text-xs text-ink/55 [@media(max-height:620px)]:hidden">
            The daily word game for people who say &ldquo;let&apos;s take this offline&rdquo;
            {puzzleNumber !== undefined && <span> · #{puzzleNumber}</span>}
          </p>
        </div>
        {action}
      </header>
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
