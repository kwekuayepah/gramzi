"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { deleteAccount, syncAccount } from "@/app/actions/account";
import type { AuthOptions } from "@/lib/auth/config";
import { MAX_GUESSES, NOTICE_MS, SIGN_IN_RETURN } from "@/lib/config";
import { getWordForPuzzle } from "@/lib/daily";
import type { Profile } from "@/lib/db/queries";
import { getGameStatus } from "@/lib/game";
import { buildResult, mergeResults, type GameResult } from "@/lib/results";
import {
  addToHistory,
  clearProgress,
  getBrowserStorage,
  hasAccountHint,
  loadGuesses,
  loadHistory,
  saveHistory,
  setAccountHint,
  type StorageLike,
} from "@/lib/storage";
import { computeStats, getSavedMessage } from "@/lib/streaks";

/**
 * - guest:     not signed in. Everything stays on this device.
 * - loading:   probably signed in; waiting to hear from the server.
 * - signed-in: the account is the source of truth.
 * - offline:   signed in, but the server could not be reached. The game works
 *              from the copy on this device and syncs when it can.
 */
export type AccountStatus = "guest" | "loading" | "signed-in" | "offline";

type AccountState = {
  status: AccountStatus;
  email: string | null;
  profile: Profile | null;
  /** Finished games known on this device, including any fetched from the account. */
  history: GameResult[];
};

function hasQueryFlag(name: string): boolean {
  return new URLSearchParams(window.location.search).has(name);
}

/** Takes the sign-in flags out of the address bar without reloading. */
function clearQueryFlags(): void {
  const url = new URL(window.location.href);
  url.searchParams.delete(SIGN_IN_RETURN.successParam);
  url.searchParams.delete(SIGN_IN_RETURN.errorParam);
  window.history.replaceState(null, "", url.pathname + url.search + url.hash);
}

/**
 * Makes sure a game already finished today is in the history, including one
 * finished before histories were kept.
 */
function loadHistoryWithToday(storage: StorageLike | null, puzzleNumber: number): GameResult[] {
  const answer = getWordForPuzzle(puzzleNumber).word;
  const guesses = loadGuesses(storage, puzzleNumber, answer.length);
  const today = buildResult(puzzleNumber, getGameStatus(guesses, answer, MAX_GUESSES), guesses.length);
  return today ? addToHistory(storage, today, puzzleNumber) : loadHistory(storage, puzzleNumber);
}

/** The signed-in account, if there is one, kept in step with the server. */
export function useAccount(puzzleNumber: number, options: AuthOptions) {
  // Read once: these describe how the page was opened.
  const [justSignedIn] = useState(() => options.enabled && hasQueryFlag(SIGN_IN_RETURN.successParam));

  const [state, setState] = useState<AccountState>(() => {
    const storage = getBrowserStorage();
    const mayBeSignedIn = options.enabled && (justSignedIn || hasAccountHint(storage));
    return {
      status: mayBeSignedIn ? "loading" : "guest",
      email: null,
      profile: null,
      history: loadHistoryWithToday(storage, puzzleNumber),
    };
  });
  const [notice, setNotice] = useState<string | null>(() =>
    hasQueryFlag(SIGN_IN_RETURN.errorParam) ? "Sign-in didn't go through. Give it another go." : null,
  );
  /** True while signing out or deleting, so buttons can show they are busy. */
  const [leaving, setLeaving] = useState(false);

  function showNotice(text: string) {
    setNotice(text);
    window.setTimeout(() => setNotice((current) => (current === text ? null : current)), NOTICE_MS);
  }

  /** Sends this device's results up, and brings the account's results down. */
  async function refresh(announce = false): Promise<void> {
    const storage = getBrowserStorage();
    const local = loadHistory(storage, puzzleNumber);

    let response;
    try {
      response = await syncAccount(local);
    } catch {
      // No connection or the server is down. Carry on from this device.
      setState((current) => ({ ...current, status: "offline", history: local }));
      return;
    }

    if (response.status === "signed-out") {
      setAccountHint(storage, false);
      setState({ status: "guest", email: null, profile: null, history: local });
      return;
    }
    if (response.status !== "ok") {
      setState((current) => ({ ...current, status: "offline", history: local }));
      return;
    }

    // The account wins where both have the same puzzle.
    const history = mergeResults(response.results, local);
    saveHistory(storage, history);
    setAccountHint(storage, true);
    setState({ status: "signed-in", email: response.email, profile: response.profile, history });

    // A returning player on a new device: confirm what came with them. A new
    // player hears this after picking a username instead.
    if (announce && response.profile) showNotice(getSavedMessage(computeStats(history, puzzleNumber)));
  }

  const onStart = useEffectEvent(() => {
    if (state.status === "loading") void refresh(justSignedIn);
    if (notice) window.setTimeout(() => setNotice(null), NOTICE_MS);
    clearQueryFlags();
  });
  const onBackOnline = useEffectEvent(() => {
    if (state.status === "offline") void refresh();
  });

  useEffect(() => {
    // Deferred a tick, so a development double-mount starts only one sync.
    const start = window.setTimeout(() => onStart());
    const listener = () => onBackOnline();
    window.addEventListener("online", listener);
    return () => {
      window.clearTimeout(start);
      window.removeEventListener("online", listener);
    };
  }, []);

  /** Call when a game ends. Saves it here first, then to the account. */
  function recordFinished(result: GameResult) {
    const history = addToHistory(getBrowserStorage(), result, puzzleNumber);
    setState((current) => ({ ...current, history }));
    if (state.status !== "guest") void refresh();
  }

  /** Call when the player has just picked their username. */
  function completeProfile(profile: Profile) {
    setState((current) => ({ ...current, profile }));
    showNotice(getSavedMessage(computeStats(state.history, puzzleNumber)));
  }

  /** Leaves this device clean and reloads as a guest. Returns false if it failed. */
  async function signOut(): Promise<boolean> {
    setLeaving(true);
    try {
      const { authClient } = await import("@/lib/auth/client");
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message);
    } catch {
      setLeaving(false);
      return false;
    }
    clearProgress(getBrowserStorage());
    // A full reload, on purpose: every piece of state starts again as a guest.
    window.location.reload();
    return true;
  }

  /** Permanently deletes the account, then reloads as a guest. Returns false if it failed. */
  async function remove(): Promise<boolean> {
    setLeaving(true);
    try {
      await deleteAccount();
    } catch {
      setLeaving(false);
      return false;
    }
    clearProgress(getBrowserStorage());
    // A full reload, on purpose: every piece of state starts again as a guest.
    window.location.reload();
    return true;
  }

  return {
    ...state,
    notice,
    leaving,
    refresh,
    recordFinished,
    completeProfile,
    signOut,
    remove,
  };
}

export type Account = ReturnType<typeof useAccount>;
