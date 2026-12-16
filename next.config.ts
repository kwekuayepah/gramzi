import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Development only: lets the dev server be opened at 127.0.0.1 as well as
  // localhost. Without this the page loads but never becomes interactive.
  allowedDevOrigins: ["127.0.0.1"],
  // Some browsers and crawlers ask for /favicon.ico no matter what the page
  // says. Send them the generated icon (app/icon.tsx) instead of a 404.
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon" }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
