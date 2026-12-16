import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { ThemeSync } from "@/components/ThemeSync";
import { BRAND } from "@/lib/brand";
import { buildThemeInitScript } from "@/lib/theme";
import "./globals.css";

// Headings, logo and tile letters. Exposed to the theme as --font-display.
const displayFont = Space_Grotesk({
  variable: "--font-space-grotesk",
  weight: ["500", "700"],
  subsets: ["latin"],
});

// Body and UI text. Exposed to the theme as --font-body.
const bodyFont = Inter({
  variable: "--font-inter",
  weight: ["400", "500"],
  subsets: ["latin"],
});

const TITLE = "Gramzi: the daily word game for tech people";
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
    { media: "(prefers-color-scheme: light)", color: BRAND.colors.paper },
    { media: "(prefers-color-scheme: dark)", color: BRAND.colors.ink },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline script below may add data-theme / data-contrast before React
    // loads, so React is told not to complain about those attributes.
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the saved theme before the first paint, so there is no flash. */}
        <script dangerouslySetInnerHTML={{ __html: buildThemeInitScript() }} />
      </head>
      <body>
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
