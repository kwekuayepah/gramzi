/**
 * The whole database, as Drizzle tables. Plain PostgreSQL: nothing here
 * depends on a particular host.
 *
 * After changing this file run `npm run db:generate` to write a migration
 * into /drizzle, then `npm run db:migrate` to apply it.
 */
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const timestamptz = (name: string) => timestamp(name, { withTimezone: true });

// ---------------------------------------------------------------------------
// Tables Better Auth needs. The property names (emailVerified, userId, ...)
// are the names Better Auth looks for, so do not rename them. The column names
// in the database are snake_case.
// ---------------------------------------------------------------------------

/** One row per person with an account. */
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
  updatedAt: timestamptz("updated_at").notNull().defaultNow(),
});

/** One row per signed-in browser. */
export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamptz("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)],
);

/** How a person signs in: one row per provider (Google, or email link). */
export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamptz("access_token_expires_at"),
    refreshTokenExpiresAt: timestamptz("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at").notNull(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)],
);

/** Short-lived tokens, such as the one inside an emailed sign-in link. */
export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamptz("expires_at").notNull(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at").notNull().defaultNow(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

/**
 * Request counters for rate limiting. Kept in the database because on
 * serverless hosting each request may land on a different machine.
 * Used by Better Auth (sign-in) and by lib/db/rate-limit.ts (everything else).
 */
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  /** Milliseconds since 1970. */
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

// ---------------------------------------------------------------------------
// Gramzi's own tables.
// ---------------------------------------------------------------------------

/** The public face of an account. Created when the player picks a username. */
export const profiles = pgTable(
  "profiles",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Lowercase letters, numbers and underscores; see lib/usernames.ts. */
    username: text("username").notNull().unique(),
    displayName: text("display_name"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  // The server validates first; this is the last line of defence.
  (table) => [check("profiles_username_format", sql`${table.username} ~ '^[a-z0-9_]{3,20}$'`)],
);

/** One finished game per person per puzzle. */
export const gameResults = pgTable(
  "game_results",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    puzzleNumber: integer("puzzle_number").notNull(),
    /** Guesses a win took. Null for a loss. */
    guesses: integer("guesses"),
    won: boolean("won").notNull(),
    nudgesUsed: integer("nudges_used").notNull().default(0),
    completedAt: timestamptz("completed_at").notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.puzzleNumber] }),
    // The server validates first; these are the last line of defence.
    check("game_results_puzzle_number", sql`${table.puzzleNumber} >= 1`),
    check("game_results_guesses", sql`${table.guesses} between 1 and 6`),
    check("game_results_nudges_used", sql`${table.nudgesUsed} between 0 and 3`),
    check("game_results_won_matches_guesses", sql`${table.won} = (${table.guesses} is not null)`),
  ],
);

/**
 * Who is friends with whom. Friendship goes both ways, so each pair is stored
 * as two rows (A to B and B to A): "my friends" is then a single lookup.
 */
export const friendships = pgTable(
  "friendships",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    friendId: text("friend_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.friendId] }),
    check("friendships_not_self", sql`${table.userId} <> ${table.friendId}`),
  ],
);
