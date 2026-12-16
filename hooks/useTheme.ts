"use client";

import { useSyncExternalStore } from "react";
import {
  getBrowserStorage,
  loadHighContrast,
  loadThemePreference,
  saveHighContrast,
  saveThemePreference,
} from "@/lib/storage";
import { getThemeAttributes, type ThemePreference } from "@/lib/theme";

/** Fired in this tab when a setting changes. Other tabs hear the "storage" event. */
const CHANGE_EVENT = "gramzi:theme-change";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Writes the saved settings onto <html>, where the theme CSS reads them. */
export function applySavedTheme(): void {
  const storage = getBrowserStorage();
  const attributes = getThemeAttributes(loadThemePreference(storage), loadHighContrast(storage));
  for (const [name, value] of Object.entries(attributes)) {
    if (value === null) document.documentElement.removeAttribute(name);
    else document.documentElement.setAttribute(name, value);
  }
}

function announceChange(): void {
  applySavedTheme();
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** The saved light / dark / system choice, and a way to change it. */
export function useThemePreference() {
  const preference = useSyncExternalStore<ThemePreference>(
    subscribe,
    () => loadThemePreference(getBrowserStorage()),
    () => "system",
  );

  function setPreference(next: ThemePreference) {
    saveThemePreference(getBrowserStorage(), next);
    announceChange();
  }

  return [preference, setPreference] as const;
}

/** Whether colourblind-friendly game colours are on, and a way to change it. */
export function useHighContrast() {
  const enabled = useSyncExternalStore(
    subscribe,
    () => loadHighContrast(getBrowserStorage()),
    () => false,
  );

  function setEnabled(next: boolean) {
    saveHighContrast(getBrowserStorage(), next);
    announceChange();
  }

  return [enabled, setEnabled] as const;
}
