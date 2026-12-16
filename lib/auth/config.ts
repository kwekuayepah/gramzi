/**
 * Which sign-in features are switched on, worked out from environment
 * variables. Server only. Nothing here opens a connection, so it is safe to
 * call while the page is being built.
 */

/** What the browser needs to know to draw the right sign-in options. */
export type AuthOptions = {
  /** False when accounts are not set up: the game is then guests-only. */
  enabled: boolean;
  google: boolean;
  magicLink: boolean;
};

function isSet(name: string): boolean {
  return Boolean(process.env[name]?.trim());
}

/**
 * Development helper: with MAGIC_LINK_DEV_LOG=1 and no Resend key, the
 * sign-in link is printed in the server log instead of being emailed.
 * Never active in production.
 */
export function isMagicLinkLoggedInDev(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.MAGIC_LINK_DEV_LOG === "1" &&
    !isSet("RESEND_API_KEY")
  );
}

export function getAuthOptions(): AuthOptions {
  const ready = isSet("DATABASE_URL") && isSet("BETTER_AUTH_SECRET");
  const google = ready && isSet("GOOGLE_CLIENT_ID") && isSet("GOOGLE_CLIENT_SECRET");
  const magicLink = ready && (isSet("RESEND_API_KEY") || isMagicLinkLoggedInDev());
  return { enabled: google || magicLink, google, magicLink };
}

/**
 * Hostnames the site answers on, for sign-in redirects. BETTER_AUTH_URL is
 * the main address; AUTH_ALLOWED_HOSTS adds others (comma separated), e.g.
 * "gramzi.vercel.app,gramzi.app,www.gramzi.app".
 */
export function getAllowedHosts(): string[] {
  const hosts = new Set<string>();
  const base = process.env.BETTER_AUTH_URL?.trim();
  if (base) {
    try {
      hosts.add(new URL(base).host);
    } catch {
      // A malformed BETTER_AUTH_URL is reported by Better Auth itself.
    }
  }
  for (const host of (process.env.AUTH_ALLOWED_HOSTS ?? "").split(",")) {
    if (host.trim()) hosts.add(host.trim());
  }
  return [...hosts];
}
