import { getAvatarTone, getInitials } from "@/lib/usernames";

/** The logo's three tile colours. Each username always lands on the same one. */
const TONES = ["bg-brand-tile text-white", "bg-green text-ink", "bg-yellow text-ink"];

type AvatarProps = {
  username: string;
  displayName?: string | null;
  /** "sm" sits in the header, "md" next to a name. */
  size?: "sm" | "md";
};

/** Initials on a coloured tile. Decorative: put the name next to it or on the button. */
export function Avatar({ username, displayName, size = "md" }: AvatarProps) {
  const box = size === "sm" ? "size-7 text-caption" : "size-10 text-small";
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-tile font-display font-bold ${box} ${TONES[getAvatarTone(username)]}`}
    >
      {getInitials(username, displayName)}
    </span>
  );
}
