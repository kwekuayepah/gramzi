import { BRAND, BRAND_FONT_STACK, WORDMARK } from "@/lib/brand";

type LogoWordmarkProps = {
  /** Width and height of one tile in pixels. Everything else scales with it. */
  size?: number;
  /** Override when rendering outside the browser, e.g. in a generated image. */
  fontFamily?: string;
};

/**
 * The word GRAMZI as a row of tiles. Uses inline styles only, so the same
 * component works in the page and inside generated images.
 */
export function LogoWordmark({ size = WORDMARK.tile, fontFamily = BRAND_FONT_STACK }: LogoWordmarkProps) {
  const scale = size / WORDMARK.tile;

  return (
    <div role="img" aria-label={BRAND.name} style={{ display: "flex", gap: WORDMARK.gap * scale }}>
      {BRAND.name.split("").map((letter) => {
        const look = WORDMARK.highlights[letter] ?? WORDMARK.neutral;
        return (
          <div
            key={letter}
            aria-hidden="true"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              width: size,
              height: size,
              borderRadius: WORDMARK.radius * scale,
              background: look.background,
              color: look.color,
              fontFamily,
              fontWeight: BRAND.font.weight,
              fontSize: WORDMARK.fontSize * scale,
              lineHeight: 1,
            }}
          >
            {letter}
          </div>
        );
      })}
    </div>
  );
}
