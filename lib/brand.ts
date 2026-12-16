/**
 * Gramzi brand tokens. This is the one place brand colours and the brand
 * font are defined. The logo, the icons, the share image and the game's
 * theme (via CSS variables set in app/layout.tsx) all read from here.
 */
export const BRAND = {
  name: "GRAMZI",
  tagline: "The daily word game for tech people",
  colors: {
    /** Dark background and dark text. */
    ink: "#111418",
    /** Neutral tile. */
    tile: "#2C3038",
    /** Correct. */
    green: "#2BB673",
    /** Hint / present. */
    yellow: "#F5C542",
    white: "#FFFFFF",
  },
  font: {
    /** The family name, as registered when generating images. */
    family: "Space Grotesk",
    weight: 700,
    /** CSS variable that next/font fills in (see app/layout.tsx). */
    cssVariable: "--font-brand",
  },
} as const;

/** Font stack for use in the browser, where next/font provides the variable. */
export const BRAND_FONT_STACK = `var(${BRAND.font.cssVariable}), "${BRAND.font.family}", sans-serif`;

/** Brand colours as CSS custom properties, for app/globals.css to build the theme on. */
export const BRAND_CSS_VARIABLES: Record<string, string> = {
  "--brand-ink": BRAND.colors.ink,
  "--brand-tile": BRAND.colors.tile,
  "--brand-green": BRAND.colors.green,
  "--brand-yellow": BRAND.colors.yellow,
  "--brand-white": BRAND.colors.white,
};

/** Wordmark geometry at its base size. Everything scales from `tile`. */
export const WORDMARK = {
  tile: 58,
  radius: 8,
  gap: 8,
  fontSize: 34,
  /** Per-letter overrides; any letter not listed is a neutral tile. */
  highlights: {
    Z: { background: BRAND.colors.yellow, color: BRAND.colors.ink },
    I: { background: BRAND.colors.green, color: BRAND.colors.ink },
  } as Record<string, { background: string; color: string }>,
  neutral: { background: BRAND.colors.tile, color: BRAND.colors.white },
} as const;

/** App icon geometry at its base size. Everything scales from `outer`. */
export const ICON = {
  outer: 168,
  outerRadius: 40,
  inner: 104,
  innerRadius: 18,
  fontSize: 72,
  letter: "G",
  dot: 18,
  dotRadius: 5,
  dotInset: 22,
} as const;
