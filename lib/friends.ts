import { GAME_NAME, INVITE_PARAM, SITE_URL } from "./config";
import type { GameResult } from "./results";
import { computeStats } from "./streaks";
import { validateUsername } from "./usernames";

/** What one friend can see of another. Deliberately little. */
export type FriendSummary = {
  username: string;
  displayName: string | null;
  currentStreak: number;
  /** Today's puzzle: null if they have not finished it yet. */
  today: { won: boolean; guesses: number | null } | null;
};

/** Builds the line a friend sees, from that friend's saved results. */
export function summarizeFriend(
  profile: { username: string; displayName: string | null },
  results: readonly GameResult[],
  todayPuzzle: number,
): FriendSummary {
  const todayResult = results.find((result) => result.puzzleNumber === todayPuzzle);
  return {
    username: profile.username,
    displayName: profile.displayName,
    currentStreak: computeStats(results, todayPuzzle).currentStreak,
    today: todayResult ? { won: todayResult.won, guesses: todayResult.guesses } : null,
  };
}

/** Longest streak first; ties go to whoever solved today in fewer guesses, then by name. */
export function sortFriends(friends: readonly FriendSummary[]): FriendSummary[] {
  const todayRank = (friend: FriendSummary) =>
    friend.today?.won ? (friend.today.guesses ?? 99) : friend.today ? 100 : 101;
  return [...friends].sort(
    (a, b) =>
      b.currentStreak - a.currentStreak ||
      todayRank(a) - todayRank(b) ||
      a.username.localeCompare(b.username),
  );
}

/** "Solved in 3", "Missed today's", or "Not played yet". Never reveals the word. */
export function describeToday(friend: FriendSummary, maxGuesses: number): string {
  if (!friend.today) return "Not played yet";
  if (!friend.today.won) return "Missed today's";
  return `Solved in ${friend.today.guesses} of ${maxGuesses}`;
}

/** "5-day streak", or "No streak" at zero. */
export function describeStreak(friend: FriendSummary): string {
  return friend.currentStreak > 0 ? `${friend.currentStreak}-day streak` : "No streak";
}

/**
 * The address invite links should point at. Always the real site, whichever
 * address the player happens to be on (an old domain, a preview build), except
 * during local development, where the link has to stay on this machine.
 */
export function getInviteOrigin(currentOrigin: string): string {
  try {
    const { hostname } = new URL(currentOrigin);
    const isLocal = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
    return isLocal ? currentOrigin : SITE_URL;
  } catch {
    return SITE_URL;
  }
}

/** The link a player shares. `origin` is the site address, e.g. https://gramzi.app */
export function buildInviteUrl(username: string, origin: string): string {
  return `${origin.replace(/\/+$/, "")}/?${INVITE_PARAM}=${encodeURIComponent(username)}`;
}

/** The message that goes with the link in the share sheet. */
export function buildInviteText(username: string, origin: string): string {
  return `Play ${GAME_NAME} with me. One tech word a day:\n${buildInviteUrl(username, origin)}`;
}

/**
 * Reads the inviter's username out of a page address's query string
 * ("?invite=name"). Null if there is none or it is not a possible username.
 */
export function parseInvite(search: string): string | null {
  const raw = new URLSearchParams(search).get(INVITE_PARAM);
  if (raw === null) return null;
  const check = validateUsername(raw);
  return check.ok ? check.username : null;
}
