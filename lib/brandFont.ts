import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { BRAND } from "./brand";

// Read once when the module loads, with a literal path, so the bundler can
// see exactly which file is needed and the image routes can be prerendered.
const data = await readFile(join(process.cwd(), "assets", "SpaceGrotesk-Bold.ttf"));

/**
 * The brand font in the shape ImageResponse expects. Generated images cannot
 * use web fonts, so the font file is embedded instead.
 * Server-only: used by the icon and Open Graph image routes.
 */
export const BRAND_IMAGE_FONTS = [
  {
    name: BRAND.font.family,
    data,
    style: "normal" as const,
    weight: BRAND.font.weight,
  },
];
