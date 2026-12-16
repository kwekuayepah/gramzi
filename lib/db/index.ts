/**
 * The database connection. Everything that talks to PostgreSQL goes through
 * getDb(), and the only setting is DATABASE_URL, so moving to another
 * Postgres host means changing that one value.
 */
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

/** False when no database is set up: the game then runs for guests only. */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function isLocalHost(url: string): boolean {
  try {
    return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

function connect(url: string): Database {
  const client = postgres(url, {
    // The app connects through a connection pooler in transaction mode, where
    // each query may run on a different connection. Prepared statements are
    // tied to one connection, so they must be off.
    prepare: false,
    // One connection per server instance: on serverless hosting there can be
    // many instances at once, and the pooler does the sharing.
    max: 1,
    // Encrypt the connection to any remote database.
    ssl: isLocalHost(url) ? false : "require",
    idle_timeout: 20,
    connect_timeout: 10,
  });
  return drizzle(client, { schema });
}

// Kept on globalThis so development hot reloads reuse the connection.
const holder = globalThis as typeof globalThis & { __gramziDb?: Database };

export function getDb(): Database {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  holder.__gramziDb ??= connect(url);
  return holder.__gramziDb;
}

export { schema };
