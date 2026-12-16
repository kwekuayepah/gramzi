import { ImageResponse } from "next/og";
import { LogoWordmark } from "@/components/LogoWordmark";
import { BRAND } from "@/lib/brand";
import { BRAND_IMAGE_FONTS } from "@/lib/brandFont";

export const alt = `Gramzi. ${BRAND.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Tile size of the wordmark in the share image, in pixels. */
const WORDMARK_TILE = 132;

/** Generated once at build time. Used for link previews in chat and social apps. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: BRAND.colors.ink,
          color: BRAND.colors.white,
          fontFamily: BRAND.font.family,
        }}
      >
        <LogoWordmark size={WORDMARK_TILE} fontFamily={BRAND.font.family} />
        <div style={{ display: "flex", marginTop: 64, fontSize: 48, fontWeight: BRAND.font.weight }}>
          {BRAND.tagline}
        </div>
      </div>
    ),
    { ...size, fonts: BRAND_IMAGE_FONTS },
  );
}
