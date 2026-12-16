"use client";

import { useState } from "react";
import { countCluesUsed } from "@/lib/clues";
import {
  MAX_GUESSES,
  PLACEHOLDER_WORD_LENGTH,
  SHARE_EMOJI,
  SHARE_EMOJI_HIGH_CONTRAST,
} from "@/lib/config";
import { buildShareText } from "@/lib/share";
import { getBrowserStorage, hasSeenHelp, markHelpSeen } from "@/lib/storage";
import { getResultDelayMs } from "@/lib/timing";
import { useGame } from "@/hooks/useGame";
import { usePuzzleNumber } from "@/hooks/usePuzzleNumber";
import { useHighContrast } from "@/hooks/useTheme";
import { Board } from "./Board";
import { IconButton } from "./Button";
import { ClueBar } from "./ClueBar";
import { FinishedBar } from "./FinishedBar";
import { HowToPlayModal } from "./HowToPlayModal";
import { SettingsIcon, StatsIcon } from "./icons";
import { Keyboard } from "./Keyboard";
import { LogoWordmark } from "./LogoWordmark";
import { ResultModal } from "./ResultModal";
import { SettingsModal } from "./SettingsModal";

/** Tile size of the wordmark in the header, in pixels. */
const HEADER_TILE_PX = 24;

/** Works out which puzzle it is, then hands over to the game for that day. */
export function Game() {
  const puzzleNumber = usePuzzleNumber();

  // Before the browser takes over there is no "today" yet, so show the board's
  // outline. It looks like the game from the first paint instead of a spinner.
  if (puzzleNumber === null) {
    return (
      <Shell>
        <div className="py-3" aria-hidden="true">
          <div className="min-h-18" />
        </div>
        <Board
          wordLength={PLACEHOLDER_WORD_LENGTH}
          maxGuesses={MAX_GUESSES}
          guesses={[]}
          restoredGuessCount={0}
          results={[]}
          currentGuess=""
          isPlaying={false}
          revealedLetter={null}
          rejectedCount={0}
          celebrate={false}
        />
        <Keyboard keyboardState={{}} onLetter={noop} onEnter={noop} onBackspace={noop} disabled />
      </Shell>
    );
  }

  // The key gives every day its own fresh state, including at midnight UTC.
  return <DailyGame key={puzzleNumber} puzzleNumber={puzzleNumber} />;
}

function noop() {}

/** Which modal the player has opened. `null` leaves it to the game. */
type Panel = "help" | "stats" | "settings" | "none" | null;

function DailyGame({ puzzleNumber }: { puzzleNumber: number }) {
  // First-time visitors get the rules. Safe to read storage here: this
  // component is only ever mounted in the browser.
  const [panel, setPanel] = useState<Panel>(() =>
    hasSeenHelp(getBrowserStorage()) ? null : "help",
  );
  const game = useGame(puzzleNumber, panel !== null && panel !== "none");
  const [highContrast] = useHighContrast();

  const isPlaying = game.status === "playing";
  const wordLength = game.word.word.length;
  // With nothing chosen, the result opens by itself once the game is over.
  const openPanel = panel ?? (isPlaying ? "none" : "stats");

  function closePanel() {
    if (panel === "help") markHelpSeen(getBrowserStorage());
    // Mid-game, go back to following the game so the result still opens by
    // itself at the end. Once it is over, closed means closed.
    setPanel(isPlaying ? null : "none");
  }

  return (
    <Shell
      actions={
        <>
          <IconButton label={isPlaying ? "Stats" : "Results"} onClick={() => setPanel("stats")}>
            <StatsIcon />
          </IconButton>
          <IconButton label="Settings" onClick={() => setPanel("settings")}>
            <SettingsIcon />
          </IconButton>
        </>
      }
    >
      <ClueBar
        puzzleNumber={puzzleNumber}
        clues={game.clues}
        guessCount={game.guesses.length}
        isPlaying={isPlaying}
        error={game.showLengthHint ? `That needs ${wordLength} letters. Any letters will do.` : null}
        outcome={game.status === "lost" ? `The word was ${game.word.word}.` : null}
        onHowToPlay={() => setPanel("help")}
      />

      <Board
        wordLength={wordLength}
        maxGuesses={MAX_GUESSES}
        guesses={game.guesses}
        restoredGuessCount={game.restoredGuessCount}
        results={game.results}
        currentGuess={game.currentGuess}
        isPlaying={isPlaying}
        revealedLetter={game.clues.revealedLetter}
        rejectedCount={game.rejectedCount}
        celebrate={game.finishedJustNow && game.status === "won"}
      />

      {isPlaying || openPanel === "stats" ? (
        <Keyboard
          keyboardState={game.keyboardState}
          onLetter={game.addLetter}
          onEnter={game.submitGuess}
          onBackspace={game.removeLetter}
        />
      ) : (
        // Game over and the result card is closed: offer the way back to it.
        <FinishedBar onSeeResult={() => setPanel("stats")} />
      )}

      {openPanel === "help" && <HowToPlayModal onClose={closePanel} />}
      {openPanel === "settings" && <SettingsModal onClose={closePanel} />}
      {openPanel === "stats" && (
        <ResultModal
          status={game.status}
          word={game.word}
          puzzleNumber={puzzleNumber}
          guessCount={game.guesses.length}
          stats={game.stats}
          shareText={buildShareText(
            puzzleNumber,
            game.results,
            countCluesUsed(game.guesses.length),
            MAX_GUESSES,
            highContrast ? SHARE_EMOJI_HIGH_CONTRAST : SHARE_EMOJI,
          )}
          // Only hold back the modal that opens by itself right after the last guess.
          delayMs={
            game.finishedJustNow && panel === null
              ? getResultDelayMs(wordLength, game.status === "won")
              : 0
          }
          onClose={closePanel}
        />
      )}
    </Shell>
  );
}

type ShellProps = {
  actions?: React.ReactNode;
  children: React.ReactNode;
};

/** The page frame. Rendered on the server too, so it must not depend on the date. */
function Shell({ actions, children }: ShellProps) {
  return (
    <div className="mx-auto flex h-dvh w-full max-w-game flex-col px-3 pb-[max(--spacing(3),env(safe-area-inset-bottom))]">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border">
        <h1>
          <LogoWordmark size={HEADER_TILE_PX} />
        </h1>
        <div className="-mr-2 flex">{actions}</div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col gap-3">{children}</main>
    </div>
  );
}
