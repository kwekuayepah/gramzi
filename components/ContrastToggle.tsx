"use client";

import { useHighContrast } from "@/hooks/useTheme";

/** Swaps green and yellow for orange and blue, which are easier to tell apart. */
export function ContrastToggle() {
  const [enabled, setEnabled] = useHighContrast();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label="High contrast colours"
      onClick={() => setEnabled(!enabled)}
      className={`flex h-7 w-12 shrink-0 items-center rounded-full border p-0.5 transition-colors ${enabled ? "border-text bg-text" : "border-border-strong bg-surface-2"}`}
    >
      <span
        className={`size-5 rounded-full transition-transform ${enabled ? "translate-x-5 bg-bg" : "bg-muted"}`}
      />
    </button>
  );
}
