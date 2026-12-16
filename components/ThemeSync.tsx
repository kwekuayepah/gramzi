"use client";

import { useLayoutEffect } from "react";
import { applySavedTheme } from "@/hooks/useTheme";

/**
 * Keeps <html> in step with the saved theme. The inline script in the layout
 * already does this before first paint; this covers two cases it cannot:
 * React resetting <html> attributes on its development re-mount, and the
 * setting being changed in another tab.
 */
export function ThemeSync() {
  useLayoutEffect(() => {
    applySavedTheme();
    window.addEventListener("storage", applySavedTheme);
    return () => window.removeEventListener("storage", applySavedTheme);
  }, []);

  return null;
}
