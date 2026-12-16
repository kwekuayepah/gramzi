import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Read .env.local the same way Next.js does.
loadEnvConfig(process.cwd());

// Migrations change tables, which needs a direct connection to the database
// (not the pooler the app uses). Set DATABASE_URL_DIRECT for that; it falls
// back to DATABASE_URL for a local database, where the two are the same.
const url = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL_DIRECT (or DATABASE_URL) in .env.local first.");

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url },
});
