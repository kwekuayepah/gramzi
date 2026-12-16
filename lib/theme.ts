import { STORAGE_KEYS } from "./config";

export const THEME_PREFERENCES = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

/** Anything we do not recognise means "follow the device". */
export function parseThemePreference(value: unknown): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

/** The attributes the theme CSS reacts to. `null` means "remove the attribute". */
export function getThemeAttributes(preference: ThemePreference, highContrast: boolean) {
  return {
    "data-theme": preference === "system" ? null : preference,
    "data-contrast": highContrast ? "high" : null,
  };
}

/**
 * A tiny script that runs before the first paint and applies the saved theme
 * to <html>, so the page never flashes the wrong colours. It is inlined into
 * the page as text, so it cannot import anything: keep it self-contained.
 */
export function buildThemeInitScript(
  keys: { theme: string; highContrast: string } = STORAGE_KEYS,
): string {
  const themeKey = JSON.stringify(keys.theme);
  const contrastKey = JSON.stringify(keys.highContrast);
  return `(function(){try{var d=document.documentElement,s=localStorage,t=JSON.parse(s.getItem(${themeKey})),c=JSON.parse(s.getItem(${contrastKey}));if(t==="light"||t==="dark")d.setAttribute("data-theme",t);if(c===true)d.setAttribute("data-contrast","high")}catch(e){}})()`;
}
