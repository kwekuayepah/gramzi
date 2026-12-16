/**
 * Better Auth, running inside this app. Sessions and accounts live in our own
 * PostgreSQL database through the Drizzle adapter.
 */
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins/magic-link";
import { GAME_NAME, RATE_LIMITS } from "../config";
import { getDb, schema } from "../db";
import { getAllowedHosts, getAuthOptions } from "./config";
import { sendMagicLinkEmail } from "./email";

function createAuth() {
  const options = getAuthOptions();
  const fallback = process.env.BETTER_AUTH_URL;
  const allowedHosts = getAllowedHosts();

  return betterAuth({
    appName: GAME_NAME,
    // More than one hostname (e.g. gramzi.app and gramzi.vercel.app): accept
    // any on the list and build redirect addresses from the one in use.
    baseURL: allowedHosts.length > 1 ? { allowedHosts, fallback } : fallback,
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDb(), { provider: "pg", schema }),

    socialProviders: options.google
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            prompt: "select_account",
          },
        }
      : {},

    // Counted in the database: on serverless hosting, memory is not shared
    // between requests. Limits are per IP address.
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/social": { window: RATE_LIMITS.signIn.windowSeconds, max: RATE_LIMITS.signIn.max },
        "/sign-in/magic-link": {
          window: RATE_LIMITS.magicLink.windowSeconds,
          max: RATE_LIMITS.magicLink.max,
        },
        "/magic-link/verify": { window: RATE_LIMITS.signIn.windowSeconds, max: RATE_LIMITS.signIn.max },
      },
    },

    plugins: [
      ...(options.magicLink
        ? [
            magicLink({
              expiresIn: 300,
              sendMagicLink: async ({ email, url }) => {
                await sendMagicLinkEmail(email, url);
              },
            }),
          ]
        : []),
      // Lets server actions set cookies. Must stay last.
      nextCookies(),
    ],
  });
}

type Auth = ReturnType<typeof createAuth>;

// Built on first use, so a site with no database configured still builds and runs.
const holder = globalThis as typeof globalThis & { __gramziAuth?: Auth };

export function getAuth(): Auth {
  holder.__gramziAuth ??= createAuth();
  return holder.__gramziAuth;
}
