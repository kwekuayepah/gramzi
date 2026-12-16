/**
 * Every query the app runs. Each one takes the user id it acts for, and that
 * id always comes from the checked session (see app/actions/account.ts),
 * never from the browser. That is what keeps people to their own data.
 */
import { and, asc, count, eq, inArray, or } from "drizzle-orm";
import type { GameResult } from "../results";
import { getDb } from "./index";
import { friendships, gameResults, profiles, user } from "./schema";

export type Profile = { username: string; displayName: string | null };

export async function getProfile(userId: string): Promise<Profile | null> {
  const rows = await getDb()
    .select({ username: profiles.username, displayName: profiles.displayName })
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);
  return rows[0] ?? null;
}

export async function isUsernameTaken(username: string): Promise<boolean> {
  const rows = await getDb()
    .select({ userId: profiles.userId })
    .from(profiles)
    .where(eq(profiles.username, username))
    .limit(1);
  return rows.length > 0;
}

/**
 * Creates the profile. Returns false if the username was taken in the
 * meantime or this person already has a profile; the unique constraints in
 * the database make that check safe against two people racing.
 */
export async function createProfile(userId: string, profile: Profile): Promise<boolean> {
  const rows = await getDb()
    .insert(profiles)
    .values({ userId, username: profile.username, displayName: profile.displayName })
    .onConflictDoNothing()
    .returning({ userId: profiles.userId });
  return rows.length > 0;
}

export async function listResults(userId: string): Promise<GameResult[]> {
  return getDb()
    .select({
      puzzleNumber: gameResults.puzzleNumber,
      won: gameResults.won,
      guesses: gameResults.guesses,
      nudgesUsed: gameResults.nudgesUsed,
    })
    .from(gameResults)
    .where(eq(gameResults.userId, userId))
    .orderBy(asc(gameResults.puzzleNumber));
}

/** Saves results, skipping any puzzle this person already has. Returns how many were new. */
export async function insertResults(userId: string, results: readonly GameResult[]): Promise<number> {
  if (results.length === 0) return 0;
  const rows = await getDb()
    .insert(gameResults)
    .values(results.map((result) => ({ userId, ...result })))
    .onConflictDoNothing()
    .returning({ puzzleNumber: gameResults.puzzleNumber });
  return rows.length;
}

/**
 * Permanently deletes a person. Their sessions, sign-in methods, profile and
 * results go with them, through the "on delete cascade" on each table.
 */
export async function deleteUser(userId: string): Promise<void> {
  await getDb().delete(user).where(eq(user.id, userId));
}

/** The account behind a username, or null if nobody has it. */
export async function getUserIdByUsername(username: string): Promise<string | null> {
  const rows = await getDb()
    .select({ userId: profiles.userId })
    .from(profiles)
    .where(eq(profiles.username, username))
    .limit(1);
  return rows[0]?.userId ?? null;
}

export async function countFriends(userId: string): Promise<number> {
  const rows = await getDb()
    .select({ total: count() })
    .from(friendships)
    .where(eq(friendships.userId, userId));
  return rows[0]?.total ?? 0;
}

/** Makes two people friends, both ways. Safe to repeat. */
export async function addFriendship(userId: string, friendId: string): Promise<void> {
  await getDb()
    .insert(friendships)
    .values([
      { userId, friendId },
      { userId: friendId, friendId: userId },
    ])
    .onConflictDoNothing();
}

/** Ends a friendship, both ways. */
export async function removeFriendship(userId: string, friendId: string): Promise<void> {
  await getDb()
    .delete(friendships)
    .where(
      or(
        and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)),
        and(eq(friendships.userId, friendId), eq(friendships.friendId, userId)),
      ),
    );
}

export type FriendRecord = Profile & { results: GameResult[] };

/** This person's friends, each with their saved results. Never anyone else's. */
export async function listFriends(userId: string): Promise<FriendRecord[]> {
  const friends = await getDb()
    .select({
      friendId: friendships.friendId,
      username: profiles.username,
      displayName: profiles.displayName,
    })
    .from(friendships)
    .innerJoin(profiles, eq(profiles.userId, friendships.friendId))
    .where(eq(friendships.userId, userId));
  if (friends.length === 0) return [];

  const rows = await getDb()
    .select({
      userId: gameResults.userId,
      puzzleNumber: gameResults.puzzleNumber,
      won: gameResults.won,
      guesses: gameResults.guesses,
      nudgesUsed: gameResults.nudgesUsed,
    })
    .from(gameResults)
    .where(
      inArray(
        gameResults.userId,
        friends.map((friend) => friend.friendId),
      ),
    )
    .orderBy(asc(gameResults.puzzleNumber));

  const byFriend = new Map<string, GameResult[]>();
  for (const { userId: owner, ...result } of rows) {
    byFriend.set(owner, [...(byFriend.get(owner) ?? []), result]);
  }
  return friends.map(({ friendId, username, displayName }) => ({
    username,
    displayName,
    results: byFriend.get(friendId) ?? [],
  }));
}
