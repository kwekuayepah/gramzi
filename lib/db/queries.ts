/**
 * Every query the app runs. Each one takes the user id it acts for, and that
 * id always comes from the checked session (see app/actions/account.ts),
 * never from the browser. That is what keeps people to their own data.
 */
import { asc, eq } from "drizzle-orm";
import type { GameResult } from "../results";
import { getDb } from "./index";
import { gameResults, profiles, user } from "./schema";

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
