import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import { BRAND, BRAND_CSS_VARIABLES } from "@/lib/brand";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Keep `weight` and `variable` in step with BRAND.font in lib/brand.ts.
// next/font needs literal values here, so they cannot be read from it.
const brandFont = Space_Grotesk({
  variable: "--font-brand",
  weight: "700",
  subsets: ["latin"],
});

const TITLE = "Gramzi: the daily word game for tech and startup people";
const DESCRIPTION =
  "Guess today's tech or startup word in six tries, unlock clues as you go, and finally learn what everyone in the meeting meant.";

// Vercel sets this to the production domain. Social previews need an absolute URL.
const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: "Gramzi", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5f0" },
    { media: "(prefers-color-scheme: dark)", color: BRAND.colors.ink },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${brandFont.variable} antialiased`}
      // Hands the brand colours to CSS; app/globals.css builds the theme on them.
      style={BRAND_CSS_VARIABLES}
    >
      <body>{children}</body>
    </html>
  );
}
