"use server";

/**
 * Everything the browser can ask the server to do with an account. The
 * browser never reaches the database itself. Each action:
 *   1. finds out who is asking from the session cookie (never from its arguments),
 *   2. applies a rate limit,
 *   3. validates what it was sent,
 *   4. touches only that person's rows.
 */
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth/session";
import { MAX_FRIENDS, RATE_LIMITS } from "@/lib/config";
import { getPuzzleNumber } from "@/lib/daily";
import {
  addFriendship,
  countFriends,
  createProfile,
  deleteUser,
  getUserIdByUsername,
  listFriends,
  removeFriendship,
  getProfile,
  insertResults,
  isUsernameTaken,
  listResults,
  type Profile,
} from "@/lib/db/queries";
import { consumeRateLimit } from "@/lib/db/rate-limit";
import { sortFriends, summarizeFriend, type FriendSummary } from "@/lib/friends";
import { findNewResults, parseResults, type GameResult } from "@/lib/results";
import { createResultChecker } from "@/lib/results-schema";
import { validateDisplayName, validateUsername } from "@/lib/usernames";

export type SyncResponse =
  | { status: "signed-out" }
  | { status: "rate-limited" }
  | { status: "invalid" }
  | {
      status: "ok";
      email: string;
      /** Null until the player has picked a username. */
      profile: Profile | null;
      /** The account's full history after this sync, oldest first. */
      results: GameResult[];
    };

/**
 * Uploads the results held on this device, skipping any puzzle the account
 * already has, and returns the account's full history. The same call covers a
 * first sign-in, a second device, and catching up after being offline.
 */
export async function syncAccount(deviceResults: unknown): Promise<SyncResponse> {
  const user = await getSessionUser();
  if (!user) return { status: "signed-out" };

  if (!(await consumeRateLimit(`sync:${user.id}`, RATE_LIMITS.syncResults))) {
    return { status: "rate-limited" };
  }

  // "Today" is the server's clock, so nobody can save a puzzle from the future.
  const today = getPuzzleNumber(new Date());
  const parsed = parseResults(deviceResults, today, createResultChecker(today));
  if (!parsed) return { status: "invalid" };

  const saved = await listResults(user.id);
  const fresh = findNewResults(parsed.results, saved);
  if (fresh.length > 0) await insertResults(user.id, fresh);

  const [profile, results] = await Promise.all([
    getProfile(user.id),
    fresh.length > 0 ? listResults(user.id) : saved,
  ]);
  return { status: "ok", email: user.email, profile, results };
}

export type UsernameResponse =
  | { status: "available"; username: string }
  | { status: "unavailable"; reason: string }
  | { status: "signed-out" }
  | { status: "rate-limited" };

/** Live check while the player types. */
export async function checkUsername(input: unknown): Promise<UsernameResponse> {
  const user = await getSessionUser();
  if (!user) return { status: "signed-out" };

  if (!(await consumeRateLimit(`username:${user.id}`, RATE_LIMITS.usernameCheck))) {
    return { status: "rate-limited" };
  }

  const check = validateUsername(input);
  if (!check.ok) return { status: "unavailable", reason: check.reason };
  if (await isUsernameTaken(check.username)) {
    return { status: "unavailable", reason: "That one is taken. Try another." };
  }
  return { status: "available", username: check.username };
}

export type ProfileResponse =
  | { status: "ok"; profile: Profile }
  | { status: "invalid"; field: "username" | "displayName"; reason: string }
  | { status: "signed-out" }
  | { status: "rate-limited" };

/** Saves the username (and optional display name) the player picked. */
export async function saveProfile(input: {
  username: unknown;
  displayName?: unknown;
}): Promise<ProfileResponse> {
  const user = await getSessionUser();
  if (!user) return { status: "signed-out" };

  if (!(await consumeRateLimit(`profile:${user.id}`, RATE_LIMITS.saveProfile))) {
    return { status: "rate-limited" };
  }

  const username = validateUsername(input?.username);
  if (!username.ok) return { status: "invalid", field: "username", reason: username.reason };
  const displayName = validateDisplayName(input?.displayName);
  if (!displayName.ok) return { status: "invalid", field: "displayName", reason: displayName.reason };

  // Already has one (a second tab, a double tap): hand it back unchanged.
  const existing = await getProfile(user.id);
  if (existing) return { status: "ok", profile: existing };

  const profile = { username: username.username, displayName: displayName.displayName };
  if (await createProfile(user.id, profile)) return { status: "ok", profile };

  // Lost a race: either someone took the name, or this person's other tab won.
  const mine = await getProfile(user.id);
  if (mine) return { status: "ok", profile: mine };
  return { status: "invalid", field: "username", reason: "That one is taken. Try another." };
}

export type DeleteResponse = { status: "ok" } | { status: "signed-out" };

/** Permanently deletes the signed-in person: user, sessions, profile and results. */
export async function deleteAccount(): Promise<DeleteResponse> {
  const user = await getSessionUser();
  if (!user) return { status: "signed-out" };

  await deleteUser(user.id);

  // The session row is gone; remove its cookies from this browser too.
  const jar = await cookies();
  for (const cookie of jar.getAll()) {
    if (cookie.name.includes("better-auth")) jar.delete(cookie.name);
  }
  return { status: "ok" };
}

export type InviteResponse =
  | { status: "ok"; friend: Profile }
  /** The link was the player's own. */
  | { status: "self" }
  /** Nobody has that username (any more). */
  | { status: "not-found" }
  /** The player has to pick a username before they can have friends. */
  | { status: "needs-username" }
  | { status: "full" }
  | { status: "signed-out" }
  | { status: "rate-limited" };

/**
 * Called when a signed-in player has opened someone's invite link: makes the
 * two of them friends, both ways, at once.
 */
export async function acceptInvite(inviterUsername: unknown): Promise<InviteResponse> {
  const user = await getSessionUser();
  if (!user) return { status: "signed-out" };

  if (!(await consumeRateLimit(`friends:${user.id}`, RATE_LIMITS.friends))) {
    return { status: "rate-limited" };
  }

  const check = validateUsername(inviterUsername);
  if (!check.ok) return { status: "not-found" };

  const mine = await getProfile(user.id);
  if (!mine) return { status: "needs-username" };
  if (mine.username === check.username) return { status: "self" };

  const inviterId = await getUserIdByUsername(check.username);
  if (!inviterId) return { status: "not-found" };

  const [myCount, theirCount] = await Promise.all([countFriends(user.id), countFriends(inviterId)]);
  if (myCount >= MAX_FRIENDS || theirCount >= MAX_FRIENDS) return { status: "full" };

  await addFriendship(user.id, inviterId);
  const friend = await getProfile(inviterId);
  return friend ? { status: "ok", friend } : { status: "not-found" };
}

export type FriendsResponse =
  | { status: "ok"; friends: FriendSummary[] }
  | { status: "signed-out" }
  | { status: "rate-limited" };

/** The signed-in player's friends: name, streak and today's result for each. */
export async function getFriends(): Promise<FriendsResponse> {
  const user = await getSessionUser();
  if (!user) return { status: "signed-out" };

  if (!(await consumeRateLimit(`friends:${user.id}`, RATE_LIMITS.friends))) {
    return { status: "rate-limited" };
  }

  const today = getPuzzleNumber(new Date());
  const records = await listFriends(user.id);
  // Only the summary leaves the server, never a friend's full history.
  const friends = records.map((record) => summarizeFriend(record, record.results, today));
  return { status: "ok", friends: sortFriends(friends) };
}

export type RemoveFriendResponse = { status: "ok" } | { status: "signed-out" } | { status: "rate-limited" };

/** Ends the friendship with one person, for both of them. */
export async function removeFriend(username: unknown): Promise<RemoveFriendResponse> {
  const user = await getSessionUser();
  if (!user) return { status: "signed-out" };

  if (!(await consumeRateLimit(`friends:${user.id}`, RATE_LIMITS.friends))) {
    return { status: "rate-limited" };
  }

  const check = validateUsername(username);
  const friendId = check.ok ? await getUserIdByUsername(check.username) : null;
  // Removing someone who is not there is not an error: the outcome is the same.
  if (friendId) await removeFriendship(user.id, friendId);
  return { status: "ok" };
}
