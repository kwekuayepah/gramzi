/** Every tunable value in the game lives here. */

export const GAME_NAME = "Gramzi";

/** Where the game lives. Used for the link in shared results and for page metadata. */
export const SITE_URL = "https://gramzi.vercel.app";

export const MAX_GUESSES = 6;

export const MIN_WORD_LENGTH = 4;
export const MAX_WORD_LENGTH = 8;
/** Board width drawn before the page knows today's word. */
export const PLACEHOLDER_WORD_LENGTH = 5;

/**
 * UTC date (YYYY-MM-DD) of puzzle #1.
 * Set this to the day the game goes live. Changing it later renumbers every puzzle.
 */
export const EPOCH_DATE = "2026-12-16";

/**
 * When each clue unlocks, counted in submitted guesses.
 * Word length and category are always visible from the start.
 */
export const CLUE_SCHEDULE = {
  hintAfterGuess: 2,
  letterAfterGuess: 4,
} as const;

/** Bump the version when the stored shape changes; old data is then ignored. */
export const STORAGE_VERSION = 1;

export const STORAGE_KEYS = {
  game: `gramzi:v${STORAGE_VERSION}:game`,
  stats: `gramzi:v${STORAGE_VERSION}:stats`,
  seenHelp: `gramzi:v${STORAGE_VERSION}:seen-help`,
  theme: `gramzi:v${STORAGE_VERSION}:theme`,
  highContrast: `gramzi:v${STORAGE_VERSION}:high-contrast`,
  /** Every finished game on this device, one entry per puzzle. */
  history: `gramzi:v${STORAGE_VERSION}:history`,
  /** True when this browser may hold a signed-in session, so it is worth asking the server. */
  accountHint: `gramzi:v${STORAGE_VERSION}:account-hint`,
  /** When the player last said "Not now" to signing up (milliseconds since 1970). */
  signUpSnoozedAt: `gramzi:v${STORAGE_VERSION}:sign-up-snoozed-at`,
  /** Username from an invite link, kept until the visitor signs in. */
  pendingInvite: `gramzi:v${STORAGE_VERSION}:pending-invite`,
} as const;

/** After "Not now", how long the sign-up prompt stays hidden. */
export const SIGN_UP_SNOOZE_DAYS = 7;

/** Username rules. The reserved and blocked words live in lib/usernames.ts. */
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
export const DISPLAY_NAME_MAX_LENGTH = 40;

/** The most clues a saved result may claim. The game itself currently gives 2. */
export const MAX_NUDGES = 3;

/** The most results one sync may send. Far above any real history. */
export const MAX_RESULTS_PER_SYNC = 2000;

/** How long to wait after the last keystroke before checking a username. */
export const USERNAME_CHECK_DELAY_MS = 350;

/**
 * Server-side limits: at most `max` requests per `windowSeconds`, per person.
 * Sign-in limits are per IP address; the rest are per signed-in account.
 */
export const RATE_LIMITS = {
  signIn: { windowSeconds: 60, max: 10 },
  magicLink: { windowSeconds: 60, max: 3 },
  syncResults: { windowSeconds: 60, max: 30 },
  usernameCheck: { windowSeconds: 60, max: 60 },
  saveProfile: { windowSeconds: 60, max: 10 },
  friends: { windowSeconds: 60, max: 30 },
} as const;

/** The most friends one account can have. Keeps the friends list quick to load. */
export const MAX_FRIENDS = 200;

/** The query flag an invite link carries: /?invite=username */
export const INVITE_PARAM = "invite";

export const KEYBOARD_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"] as const;

export const SHARE_EMOJI = {
  correct: "🟩",
  present: "🟨",
  absent: "⬛",
} as const;

/** Used when the player has high-contrast mode on, to match what they saw. */
export const SHARE_EMOJI_HIGH_CONTRAST = {
  correct: "🟧",
  present: "🟦",
  absent: "⬛",
} as const;

/** How long the "Copied" toast stays up. Keep in step with --animate-toast. */
export const TOAST_MS = 1500;

/** How often an open tab checks whether the UTC day has rolled over. */
export const DAY_CHECK_INTERVAL_MS = 60_000;

/** Tile animation timings, in milliseconds. The CSS keyframes live in app/globals.css. */
export const ANIMATION = {
  /** One tile flipping over to show its colour. */
  revealMs: 250,
  /** Gap between one tile starting its flip and the next. */
  revealStaggerMs: 100,
  /** One tile hopping when the word is solved. */
  bounceMs: 600,
  /** Gap between one tile starting its hop and the next. */
  bounceStaggerMs: 90,
  /** Breather between the last animation and the result appearing. */
  resultPauseMs: 350,
} as const;

/** How long a status message at the top of the screen stays up. */
export const NOTICE_MS = 5000;

/**
 * Where sign-in sends the player back to. The query flags tell the page to
 * check in with the server, or to say that sign-in failed.
 */
export const SIGN_IN_RETURN = {
  successParam: "signed-in",
  errorParam: "sign-in-error",
  successUrl: "/?signed-in=1",
  errorUrl: "/?sign-in-error=1",
} as const;
