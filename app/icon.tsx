import { ImageResponse } from "next/og";
import { LogoIcon } from "@/components/LogoIcon";
import { BRAND } from "@/lib/brand";
import { BRAND_IMAGE_FONTS } from "@/lib/brandFont";

/** Browser tab icon. Drawn larger than a tab needs so it stays sharp on dense screens. */
export const size = { width: 96, height: 96 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<LogoIcon size={size.width} fontFamily={BRAND.font.family} />, {
    ...size,
    fonts: BRAND_IMAGE_FONTS,
  });
}
