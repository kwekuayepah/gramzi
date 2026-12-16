"use client";

import { useState } from "react";
import type { AuthOptions } from "@/lib/auth/config";
import { countCluesUsed } from "@/lib/clues";
import {
  MAX_GUESSES,
  PLACEHOLDER_WORD_LENGTH,
  SHARE_EMOJI,
  SHARE_EMOJI_HIGH_CONTRAST,
} from "@/lib/config";
import { buildShareText } from "@/lib/share";
import {
  getBrowserStorage,
  hasSeenHelp,
  isSignUpSnoozed,
  markHelpSeen,
  snoozeSignUp,
} from "@/lib/storage";
import { computeStats, summarizeDeviceStats } from "@/lib/streaks";
import { getResultDelayMs } from "@/lib/timing";
import { useAccount } from "@/hooks/useAccount";
import { useGame } from "@/hooks/useGame";
import { usePuzzleNumber } from "@/hooks/usePuzzleNumber";
import { useHighContrast } from "@/hooks/useTheme";
import { AuthModal } from "./AuthModal";
import { Avatar } from "./Avatar";
import { Board } from "./Board";
import { IconButton, TextLink } from "./Button";
import { ClueBar } from "./ClueBar";
import { FinishedBar } from "./FinishedBar";
import { FriendsModal } from "./FriendsModal";
import { HowToPlayModal } from "./HowToPlayModal";
import { SettingsIcon, StatsIcon } from "./icons";
import { Keyboard } from "./Keyboard";
import { LogoWordmark } from "./LogoWordmark";
import { Notice } from "./Notice";
import { ResultModal } from "./ResultModal";
import { SettingsModal } from "./SettingsModal";
import { SignUpPrompt } from "./SignUpPrompt";
import { UsernameModal } from "./UsernameModal";

/** Tile size of the wordmark in the header, in pixels. */
const HEADER_TILE_PX = 24;

type GameProps = {
  /** Which sign-in options exist. All off when accounts are not set up. */
  auth: AuthOptions;
};

/** Works out which puzzle it is, then hands over to the game for that day. */
export function Game({ auth }: GameProps) {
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
  return <DailyGame key={puzzleNumber} puzzleNumber={puzzleNumber} auth={auth} />;
}

function noop() {}

/** Which modal the player has opened. `null` leaves it to the game. */
type Panel = "help" | "stats" | "settings" | "auth" | "username" | "friends" | "none" | null;

function DailyGame({ puzzleNumber, auth }: { puzzleNumber: number; auth: AuthOptions }) {
  // First-time visitors get the rules. Safe to read storage here: this
  // component is only ever mounted in the browser.
  const [panel, setPanel] = useState<Panel>(() =>
    hasSeenHelp(getBrowserStorage()) ? null : "help",
  );
  const [signUpSnoozed, setSignUpSnoozed] = useState(() =>
    isSignUpSnoozed(getBrowserStorage(), new Date()),
  );
  const [usernameSkipped, setUsernameSkipped] = useState(false);

  const account = useAccount(puzzleNumber, auth);
  // A new account's one remaining step. Asked once per visit; skippable.
  const needsUsername =
    account.status === "signed-in" && account.profile === null && !usernameSkipped;

  const game = useGame(
    puzzleNumber,
    (panel !== null && panel !== "none") || (panel === null && needsUsername),
    account.recordFinished,
  );
  const [highContrast] = useHighContrast();

  const isPlaying = game.status === "playing";
  const wordLength = game.word.word.length;
  // With nothing chosen: a new account picks a username; otherwise the result
  // opens by itself once the game is over.
  const openPanel = panel ?? (needsUsername ? "username" : isPlaying ? "none" : "stats");

  // Guests see the totals kept on this device; an account's come from its history.
  const stats =
    account.status === "guest"
      ? summarizeDeviceStats(game.stats, puzzleNumber)
      : computeStats(account.history, puzzleNumber);
  // After a win, or after any finished game for someone a friend invited.
  const offerSignUp =
    auth.enabled &&
    account.status === "guest" &&
    !signUpSnoozed &&
    (game.status === "won" || (!isPlaying && account.invitedBy !== null));

  function closePanel() {
    if (panel === "help") markHelpSeen(getBrowserStorage());
    if (openPanel === "username") setUsernameSkipped(true);
    // Mid-game, go back to following the game so the result still opens by
    // itself at the end. Once it is over, closed means closed.
    setPanel(isPlaying ? null : "none");
  }

  function notNow() {
    snoozeSignUp(getBrowserStorage(), new Date());
    setSignUpSnoozed(true);
    // From the result card, stay on the card; from the sign-in panel, close it.
    if (openPanel === "auth") closePanel();
  }

  return (
    <Shell
      actions={
        <>
          {auth.enabled && account.status === "guest" && (
            <TextLink className="mr-2 self-center" onClick={() => setPanel("auth")}>
              Sign in
            </TextLink>
          )}
          <IconButton label={isPlaying ? "Stats" : "Results"} onClick={() => setPanel("stats")}>
            <StatsIcon />
          </IconButton>
          <IconButton
            label={account.profile ? `Settings and account, @${account.profile.username}` : "Settings"}
            onClick={() => setPanel("settings")}
          >
            {account.profile ? (
              <Avatar size="sm" username={account.profile.username} displayName={account.profile.displayName} />
            ) : (
              <SettingsIcon />
            )}
          </IconButton>
        </>
      }
    >
      {account.notice && <Notice>{account.notice}</Notice>}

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
      {openPanel === "settings" && (
        <SettingsModal
          onClose={closePanel}
          account={auth.enabled ? account : undefined}
          onSignIn={() => setPanel("auth")}
          onPickUsername={() => setPanel("username")}
          onFriends={() => setPanel("friends")}
        />
      )}
      {openPanel === "auth" && (
        <AuthModal options={auth} invitedBy={account.invitedBy} onClose={closePanel} onNotNow={notNow} />
      )}
      {openPanel === "friends" && account.profile && (
        <FriendsModal username={account.profile.username} onClose={closePanel} />
      )}
      {openPanel === "username" && (
        <UsernameModal
          onClose={closePanel}
          onSaved={(profile) => {
            account.completeProfile(profile);
            setPanel(isPlaying ? null : "none");
          }}
        />
      )}
      {openPanel === "stats" && (
        <ResultModal
          status={game.status}
          word={game.word}
          puzzleNumber={puzzleNumber}
          guessCount={game.guesses.length}
          stats={stats}
          shareText={buildShareText(
            puzzleNumber,
            game.word.category,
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
        >
          {offerSignUp && (
            <SignUpPrompt
              invitedBy={account.invitedBy}
              onSignUp={() => setPanel("auth")}
              onNotNow={notNow}
            />
          )}
          {!isPlaying && account.profile && (
            <p className="mt-4 text-center">
              <TextLink onClick={() => setPanel("friends")}>See how your friends did</TextLink>
            </p>
          )}
        </ResultModal>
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
