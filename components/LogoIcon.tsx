import { BRAND, BRAND_FONT_STACK, ICON } from "@/lib/brand";

type LogoIconProps = {
  /** Width and height of the whole icon in pixels. Everything else scales with it. */
  size?: number;
  /** Override when rendering outside the browser, e.g. in a generated image. */
  fontFamily?: string;
};

/**
 * The app icon: a green "G" tile on a dark rounded square, with a yellow
 * hint dot in the corner. Inline styles only, so it also works in generated images.
 */
export function LogoIcon({ size = ICON.outer, fontFamily = BRAND_FONT_STACK }: LogoIconProps) {
  const scale = size / ICON.outer;

  return (
    <div
      role="img"
      aria-label={BRAND.name}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: size * ICON.outerRadiusRatio,
        background: BRAND.colors.ink,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: ICON.inner * scale,
          height: ICON.inner * scale,
          borderRadius: ICON.innerRadius * scale,
          background: BRAND.colors.green,
          color: BRAND.colors.ink,
          fontFamily,
          fontWeight: BRAND.font.weight,
          fontSize: ICON.fontSize * scale,
          lineHeight: 1,
        }}
      >
        {ICON.letter}
      </div>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: ICON.dotInset * scale,
          right: ICON.dotInset * scale,
          width: ICON.dot * scale,
          height: ICON.dot * scale,
          borderRadius: ICON.dotRadius * scale,
          background: BRAND.colors.yellow,
        }}
      />
    </div>
  );
}
