import { DISPLAY_NAME_MAX_LENGTH, USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from "./config";

/** Names that would confuse people or collide with pages we may add. */
export const RESERVED_USERNAMES: readonly string[] = [
  "admin", "administrator", "root", "system", "support", "help", "staff", "team", "mod",
  "moderator", "official", "gramzi", "gramzi_team", "gramzi_support", "security", "owner",
  "api", "auth", "login", "logout", "signin", "signout", "signup", "register", "account",
  "settings", "profile", "privacy", "terms", "about", "contact", "styleguide", "friends",
  "leaderboard", "stats", "play", "game", "null", "undefined", "anonymous", "guest", "me",
  "you", "everyone", "nobody", "user", "username", "test",
];

/** Blocked wherever they appear in a name, including with digits standing in for letters. */
const BLOCKED_FRAGMENTS: readonly string[] = [
  "fuck", "shit", "cunt", "bitch", "nigger", "nigga", "faggot", "fag", "retard", "rape",
  "rapist", "whore", "slut", "nazi", "hitler", "kike", "spic", "chink", "tranny", "pedo",
  "cock", "dick", "pussy", "penis", "vagina", "porn", "asshole", "wank", "twat",
];

/** Short words that are only a problem as the whole name (they sit inside innocent words). */
const BLOCKED_WHOLE: readonly string[] = ["ass", "cum", "sex", "tit", "tits", "anal", "kkk"];

const ALLOWED = /^[a-z0-9_]+$/;

const LOOKALIKES: Record<string, string> = {
  "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "9": "g",
};

/** Strips underscores and turns look-alike digits into letters, to catch "sh1t" and "f_u_c_k". */
function flatten(username: string): string {
  return username.replace(/_/g, "").replace(/[0-9]/g, (digit) => LOOKALIKES[digit] ?? digit);
}

function isBlocked(username: string): boolean {
  const flat = flatten(username);
  const plain = username.replace(/_/g, "");
  return (
    BLOCKED_WHOLE.includes(flat) ||
    BLOCKED_WHOLE.includes(plain) ||
    BLOCKED_FRAGMENTS.some((fragment) => flat.includes(fragment) || plain.includes(fragment))
  );
}

export type UsernameCheck =
  | { ok: true; username: string }
  | { ok: false; reason: string };

/** What the player typed, tidied up: no spaces around it, all lowercase. */
export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

/**
 * Checks everything about a username except whether someone already has it.
 * The reason is written to be shown to the player as it is.
 */
export function validateUsername(input: unknown): UsernameCheck {
  if (typeof input !== "string") return { ok: false, reason: "Pick a username." };
  const username = normalizeUsername(input);

  if (username.length < USERNAME_MIN_LENGTH) {
    return { ok: false, reason: `Use at least ${USERNAME_MIN_LENGTH} characters.` };
  }
  if (username.length > USERNAME_MAX_LENGTH) {
    return { ok: false, reason: `Keep it to ${USERNAME_MAX_LENGTH} characters or fewer.` };
  }
  if (!ALLOWED.test(username)) {
    return { ok: false, reason: "Use only lowercase letters, numbers and underscores." };
  }
  if (RESERVED_USERNAMES.includes(username) || RESERVED_USERNAMES.includes(flatten(username))) {
    return { ok: false, reason: "That one is reserved. Try another." };
  }
  if (isBlocked(username)) {
    return { ok: false, reason: "That one isn't allowed. Try another." };
  }
  return { ok: true, username };
}

export type DisplayNameCheck =
  | { ok: true; displayName: string | null }
  | { ok: false; reason: string };

/** The display name is optional. Blank means "none". */
export function validateDisplayName(input: unknown): DisplayNameCheck {
  if (input === null || input === undefined) return { ok: true, displayName: null };
  if (typeof input !== "string") return { ok: false, reason: "That name doesn't look right." };

  // Collapse runs of spaces and drop characters that cannot be seen.
  const displayName = input
    .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  if (displayName === "") return { ok: true, displayName: null };
  if (displayName.length > DISPLAY_NAME_MAX_LENGTH) {
    return { ok: false, reason: `Keep it to ${DISPLAY_NAME_MAX_LENGTH} characters or fewer.` };
  }
  if (isBlocked(displayName.toLowerCase().replace(/[^a-z0-9]/g, ""))) {
    return { ok: false, reason: "That name isn't allowed. Try another." };
  }
  return { ok: true, displayName };
}

/** One or two letters for the avatar tile: from the display name if there is one. */
export function getInitials(username: string, displayName?: string | null): string {
  const words = (displayName ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

  const parts = username.split("_").filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return username.replace(/_/g, "").slice(0, 2).toUpperCase();
}

/** How many avatar colours there are. Each username always gets the same one. */
export const AVATAR_TONE_COUNT = 3;

export function getAvatarTone(username: string): number {
  let hash = 0;
  for (const character of username) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return hash % AVATAR_TONE_COUNT;
}
