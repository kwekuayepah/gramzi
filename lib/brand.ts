/**
 * Core Gramzi brand values for places that cannot read CSS: the generated
 * icons, the share image and the logo components they are built from.
 *
 * app/globals.css is the source of truth for the site's theme. These values
 * repeat the brand ones from there, and tests/theme.test.ts checks they match.
 */
export const BRAND = {
  name: "GRAMZI",
  tagline: "The daily word game for tech people",
  colors: {
    /** Dark background and dark text. --ink */
    ink: "#111418",
    /** Neutral tile. --tile */
    tile: "#2C3038",
    /** Correct. --green */
    green: "#2BB673",
    /** Hint / present. --yellow */
    yellow: "#F5C542",
    /** --white */
    white: "#FFFFFF",
    /** Light page background. The light half of --bg */
    paper: "#F8F4EC",
  },
  font: {
    /** The family name, as registered when generating images. */
    family: "Space Grotesk",
    weight: 700,
    /** The CSS variable the theme exposes for the display font. */
    cssVariable: "--font-display",
  },
} as const;

/** Font stack for the logo in the browser, where the theme provides the variable. */
export const BRAND_FONT_STACK = `var(${BRAND.font.cssVariable}), "${BRAND.font.family}", sans-serif`;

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
  /** Corner radius as a share of the icon's width (22%). */
  outerRadiusRatio: 0.22,
  inner: 104,
  innerRadius: 18,
  fontSize: 72,
  letter: "G",
  dot: 18,
  dotRadius: 5,
  dotInset: 22,
} as const;
