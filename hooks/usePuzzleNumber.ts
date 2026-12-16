"use client";

import { useSyncExternalStore } from "react";
import { DAY_CHECK_INTERVAL_MS } from "@/lib/config";
import { getPuzzleNumber } from "@/lib/daily";

/** Re-checks the date when the tab comes back into view, and on a slow timer. */
function subscribe(onChange: () => void): () => void {
  window.addEventListener("focus", onChange);
  document.addEventListener("visibilitychange", onChange);
  const timer = window.setInterval(onChange, DAY_CHECK_INTERVAL_MS);
  return () => {
    window.removeEventListener("focus", onChange);
    document.removeEventListener("visibilitychange", onChange);
    window.clearInterval(timer);
  };
}

const getClientSnapshot = (): number | null => getPuzzleNumber(new Date());
const getServerSnapshot = (): number | null => null;

/**
 * Today's puzzle number, or null while rendering on the server.
 * The page is prerendered at build time, so "today" can only be known in the
 * browser. The number changes by itself when the UTC day rolls over.
 */
export function usePuzzleNumber(): number | null {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
