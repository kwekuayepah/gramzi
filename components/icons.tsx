/** The only icons on the site: the few that are universal enough to skip a label. */

type IconProps = { className?: string };

const BASE = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function StatsIcon({ className = "size-5" }: IconProps) {
  return (
    <svg {...BASE} className={className}>
      <path d="M5 20v-6M12 20V4M19 20v-9" />
    </svg>
  );
}

export function SettingsIcon({ className = "size-5" }: IconProps) {
  return (
    <svg {...BASE} className={className}>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </svg>
  );
}

export function CloseIcon({ className = "size-5" }: IconProps) {
  return (
    <svg {...BASE} className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function BackspaceIcon({ className = "size-5" }: IconProps) {
  return (
    <svg {...BASE} className={className}>
      <path d="M9 5h11v14H9l-6-7 6-7zM12 9l5 6M17 9l-5 6" />
    </svg>
  );
}
