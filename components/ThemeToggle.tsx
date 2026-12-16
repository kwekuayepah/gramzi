"use client";

import { useThemePreference } from "@/hooks/useTheme";
import { THEME_PREFERENCES, type ThemePreference } from "@/lib/theme";

const LABELS: Record<ThemePreference, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

/** Light / dark / follow the device. The choice is saved in the browser. */
export function ThemeToggle() {
  const [preference, setPreference] = useThemePreference();

  return (
    <div role="radiogroup" aria-label="Theme" className="flex rounded-button border border-border-strong p-1">
      {THEME_PREFERENCES.map((option) => {
        const selected = option === preference;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setPreference(option)}
            className={`h-9 flex-1 rounded-key px-3 text-small font-medium transition-colors ${selected ? "bg-text text-bg" : "text-muted hover:text-text"}`}
          >
            {LABELS[option]}
          </button>
        );
      })}
    </div>
  );
}
