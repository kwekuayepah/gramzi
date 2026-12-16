/**
 * Checks the queries against a real PostgreSQL database. Skipped unless
 * TEST_DATABASE_URL is set, so the normal test run needs no database:
 *
 *   TEST_DATABASE_URL=postgres://postgres:localdev@localhost:54329/gramzi npm test
 *
 * Point it at a throwaway database with the migrations applied. It only
 * touches rows it creates, and removes them afterwards.
 */
import { eq, like } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { GameResult } from "@/lib/results";

const url = process.env.TEST_DATABASE_URL;
const PREFIX = `test-${Date.now()}-`;
const ALICE = `${PREFIX}alice`;
const BOB = `${PREFIX}bob`;

const win = (puzzleNumber: number, guesses = 3): GameResult => ({
  puzzleNumber,
  won: true,
  guesses,
  nudgesUsed: 0,
});

describe.skipIf(!url)("database", () => {
  let db: typeof import("@/lib/db");
  let queries: typeof import("@/lib/db/queries");
  let limiter: typeof import("@/lib/db/rate-limit");

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    db = await import("@/lib/db");
    queries = await import("@/lib/db/queries");
    limiter = await import("@/lib/db/rate-limit");
    const { user } = db.schema;
    await db.getDb().insert(user).values([
      { id: ALICE, name: "Alice", email: `${ALICE}@example.test` },
      { id: BOB, name: "Bob", email: `${BOB}@example.test` },
    ]);
  });

  afterAll(async () => {
    if (!db) return;
    const { user, rateLimit } = db.schema;
    await db.getDb().delete(user).where(like(user.id, `${PREFIX}%`));
    await db.getDb().delete(rateLimit).where(like(rateLimit.key, `gramzi:${PREFIX}%`));
  });

  it("keeps each person's results to themselves", async () => {
    await queries.insertResults(ALICE, [win(1), win(2)]);
    await queries.insertResults(BOB, [win(1, 6)]);
    expect(await queries.listResults(ALICE)).toEqual([win(1), win(2)]);
    expect(await queries.listResults(BOB)).toEqual([win(1, 6)]);
  });

  it("skips puzzles already saved and never overwrites them", async () => {
    const added = await queries.insertResults(ALICE, [win(2, 6), win(3, 4)]);
    expect(added).toBe(1);
    expect(await queries.listResults(ALICE)).toEqual([win(1), win(2), win(3, 4)]);
  });

  it("refuses rows that break the rules, even if the server check were skipped", async () => {
    const bad: GameResult[] = [
      { puzzleNumber: 9, won: true, guesses: 7, nudgesUsed: 0 },
      { puzzleNumber: 9, won: true, guesses: null, nudgesUsed: 0 },
      { puzzleNumber: 9, won: false, guesses: 3, nudgesUsed: 0 },
      { puzzleNumber: 9, won: true, guesses: 3, nudgesUsed: 4 },
      { puzzleNumber: 0, won: true, guesses: 3, nudgesUsed: 0 },
    ];
    for (const row of bad) {
      await expect(queries.insertResults(ALICE, [row])).rejects.toThrow();
    }
  });

  it("makes usernames unique and one per person", async () => {
    const name = `t${Date.now().toString(36)}`.slice(0, 20);
    expect(await queries.isUsernameTaken(name)).toBe(false);
    expect(await queries.createProfile(ALICE, { username: name, displayName: "Alice A" })).toBe(true);
    expect(await queries.isUsernameTaken(name)).toBe(true);
    // Bob cannot take Alice's name, and Alice cannot have a second profile.
    expect(await queries.createProfile(BOB, { username: name, displayName: null })).toBe(false);
    expect(await queries.createProfile(ALICE, { username: `${name}2`.slice(0, 20), displayName: null })).toBe(false);
    expect(await queries.getProfile(ALICE)).toEqual({ username: name, displayName: "Alice A" });
    expect(await queries.getProfile(BOB)).toBeNull();
  });

  it("rejects a malformed username at the database too", async () => {
    await expect(queries.createProfile(BOB, { username: "Not OK!", displayName: null })).rejects.toThrow();
  });

  it("allows requests up to the limit, then blocks", async () => {
    const rule = { windowSeconds: 60, max: 3 };
    const key = `${PREFIX}limit`;
    const allowed = [];
    for (let i = 0; i < 5; i++) allowed.push(await limiter.consumeRateLimit(key, rule));
    expect(allowed).toEqual([true, true, true, false, false]);
    // A different key has its own count.
    expect(await limiter.consumeRateLimit(`${key}-other`, rule)).toBe(true);
  });

  it("starts a fresh count once the window has passed", async () => {
    const key = `${PREFIX}window`;
    expect(await limiter.consumeRateLimit(key, { windowSeconds: 0, max: 1 })).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(await limiter.consumeRateLimit(key, { windowSeconds: 0, max: 1 })).toBe(true);
  });

  it("deletes a person along with their profile and results, and nobody else's", async () => {
    const { profiles, gameResults } = db.schema;
    await queries.deleteUser(ALICE);
    expect(await queries.listResults(ALICE)).toEqual([]);
    expect(await queries.getProfile(ALICE)).toBeNull();
    expect(await db.getDb().select().from(profiles).where(eq(profiles.userId, ALICE))).toEqual([]);
    expect(await db.getDb().select().from(gameResults).where(eq(gameResults.userId, ALICE))).toEqual([]);
    expect(await queries.listResults(BOB)).toEqual([win(1, 6)]);
  });
});
