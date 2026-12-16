"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { getUnlockedClues } from "@/lib/clues";
import { MAX_GUESSES } from "@/lib/config";
import { getWordForPuzzle } from "@/lib/daily";
import { getGameStatus, getKeyboardState, isValidGuess, scoreGuess } from "@/lib/game";
import { buildResult, type GameResult } from "@/lib/results";
import { recordResult } from "@/lib/stats";
import { getBrowserStorage, loadGuesses, loadStats, saveGame, saveStats } from "@/lib/storage";

const SINGLE_LETTER = /^[a-zA-Z]$/;

/** Keys pressed on a focused button belong to that button, unless it is one of ours. */
function isForAnotherControl(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest("[data-game-keyboard]")) return false;
  return target.closest("button, a, input, textarea, select") !== null;
}

/**
 * All state for one day's game. Mount it with `key={puzzleNumber}` so a new
 * day starts from a clean slate. Only ever rendered in the browser.
 */
export function useGame(
  puzzleNumber: number,
  paused: boolean,
  /** Called once, with the result, at the moment the game ends. */
  onFinished?: (result: GameResult) => void,
) {
  const word = getWordForPuzzle(puzzleNumber);
  const answer = word.word;

  const [guesses, setGuesses] = useState(() =>
    loadGuesses(getBrowserStorage(), puzzleNumber, answer.length),
  );
  // How many guesses came back from storage. Those rows are shown already
  // revealed; only guesses made in this visit flip.
  const [restoredGuessCount] = useState(guesses.length);
  const [stats, setStats] = useState(() => loadStats(getBrowserStorage()));
  const [currentGuess, setCurrentGuess] = useState("");
  const [rejectedCount, setRejectedCount] = useState(0);
  const [showLengthHint, setShowLengthHint] = useState(false);
  // False when a finished game was loaded from storage: no need to replay the ending.
  const [finishedJustNow, setFinishedJustNow] = useState(false);

  const status = getGameStatus(guesses, answer, MAX_GUESSES);
  const canType = status === "playing" && !paused;

  function addLetter(letter: string) {
    if (!canType || currentGuess.length >= answer.length) return;
    setCurrentGuess(currentGuess + letter.toUpperCase());
    setShowLengthHint(false);
  }

  function removeLetter() {
    if (!canType) return;
    setCurrentGuess(currentGuess.slice(0, -1));
    setShowLengthHint(false);
  }

  function submitGuess() {
    if (!canType) return;
    if (!isValidGuess(currentGuess, answer.length)) {
      setRejectedCount(rejectedCount + 1);
      setShowLengthHint(true);
      return;
    }

    const nextGuesses = [...guesses, currentGuess];
    const storage = getBrowserStorage();
    setGuesses(nextGuesses);
    setCurrentGuess("");
    saveGame(storage, { puzzleNumber, guesses: nextGuesses });

    const nextStatus = getGameStatus(nextGuesses, answer, MAX_GUESSES);
    if (nextStatus !== "playing") {
      const nextStats = recordResult(stats, puzzleNumber, nextStatus === "won", nextGuesses.length);
      setStats(nextStats);
      setFinishedJustNow(true);
      saveStats(storage, nextStats);
      const result = buildResult(puzzleNumber, nextStatus, nextGuesses.length);
      if (result) onFinished?.(result);
    }
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isForAnotherControl(event.target)) return;

    if (event.key === "Enter") {
      // Stops a focused on-screen key from also being "clicked" by Enter.
      event.preventDefault();
      if (!event.repeat) submitGuess();
    } else if (event.key === "Backspace") {
      removeLetter();
    } else if (SINGLE_LETTER.test(event.key)) {
      addLetter(event.key);
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return {
    word,
    guesses,
    restoredGuessCount,
    results: guesses.map((guess) => scoreGuess(guess, answer)),
    currentGuess,
    status,
    stats,
    clues: getUnlockedClues(word, guesses),
    keyboardState: getKeyboardState(guesses, answer),
    rejectedCount,
    showLengthHint,
    finishedJustNow,
    addLetter,
    removeLetter,
    submitGuess,
  };
}
