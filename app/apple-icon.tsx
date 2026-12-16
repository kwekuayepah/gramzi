import { ImageResponse } from "next/og";
import { LogoIcon } from "@/components/LogoIcon";
import { BRAND } from "@/lib/brand";
import { BRAND_IMAGE_FONTS } from "@/lib/brandFont";

/** Home-screen icon for iPhone and iPad. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<LogoIcon size={size.width} fontFamily={BRAND.font.family} />, {
    ...size,
    fonts: BRAND_IMAGE_FONTS,
  });
}
