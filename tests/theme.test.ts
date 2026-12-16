import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BRAND } from "@/lib/brand";
import { STORAGE_KEYS } from "@/lib/config";
import {
  loadHighContrast,
  loadThemePreference,
  saveHighContrast,
  saveThemePreference,
  type StorageLike,
} from "@/lib/storage";
import { buildThemeInitScript, getThemeAttributes, parseThemePreference } from "@/lib/theme";

const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

function cssVariable(name: string): string {
  const match = css.match(new RegExp(`^\\s*--${name}:\\s*([^;]+);`, "m"));
  if (!match) throw new Error(`--${name} is not defined in app/globals.css`);
  return match[1].trim().toLowerCase();
}

function fakeStorage(initial: Record<string, string> = {}): StorageLike {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

describe("brand values match the theme file", () => {
  it.each([
    ["ink", BRAND.colors.ink],
    ["green", BRAND.colors.green],
    ["yellow", BRAND.colors.yellow],
    ["tile", BRAND.colors.tile],
    ["white", BRAND.colors.white],
  ])("--%s", (name, value) => {
    expect(cssVariable(name)).toBe(value.toLowerCase());
  });

  it("paper is the light page background", () => {
    expect(cssVariable("bg")).toContain(`light-dark(${BRAND.colors.paper.toLowerCase()},`);
  });
});

describe("no raw colours outside the theme files", () => {
  it("keeps hex and rgb values out of components, hooks and pages", async () => {
    const { readdirSync } = await import("node:fs");
    const offenders: string[] = [];
    for (const dir of ["components", "hooks", "app"]) {
      for (const file of readdirSync(join(process.cwd(), dir), { recursive: true })) {
        const name = String(file);
        if (!/\.(ts|tsx)$/.test(name)) continue;
        const source = readFileSync(join(process.cwd(), dir, name), "utf8");
        if (/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(source)) offenders.push(`${dir}/${name}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe("parseThemePreference", () => {
  it("accepts light and dark", () => {
    expect(parseThemePreference("light")).toBe("light");
    expect(parseThemePreference("dark")).toBe("dark");
  });

  it("falls back to system for anything else", () => {
    for (const value of ["system", "", "blue", null, undefined, 1, {}]) {
      expect(parseThemePreference(value)).toBe("system");
    }
  });
});

describe("getThemeAttributes", () => {
  it("sets nothing when following the device", () => {
    expect(getThemeAttributes("system", false)).toEqual({
      "data-theme": null,
      "data-contrast": null,
    });
  });

  it("sets the chosen theme and high contrast", () => {
    expect(getThemeAttributes("dark", true)).toEqual({
      "data-theme": "dark",
      "data-contrast": "high",
    });
  });
});

describe("theme storage", () => {
  it("round-trips the theme preference", () => {
    const storage = fakeStorage();
    expect(loadThemePreference(storage)).toBe("system");
    saveThemePreference(storage, "dark");
    expect(loadThemePreference(storage)).toBe("dark");
  });

  it("round-trips high contrast", () => {
    const storage = fakeStorage();
    expect(loadHighContrast(storage)).toBe(false);
    saveHighContrast(storage, true);
    expect(loadHighContrast(storage)).toBe(true);
  });

  it("ignores junk and missing storage", () => {
    const junk = fakeStorage({ [STORAGE_KEYS.theme]: "{oops", [STORAGE_KEYS.highContrast]: '"yes"' });
    expect(loadThemePreference(junk)).toBe("system");
    expect(loadHighContrast(junk)).toBe(false);
    expect(loadThemePreference(null)).toBe("system");
  });
});

describe("buildThemeInitScript", () => {
  /** Runs the inline script against a fake page and reports what it set. */
  function run(saved: Record<string, string>, storageThrows = false) {
    const attributes: Record<string, string> = {};
    const document = {
      documentElement: {
        setAttribute: (name: string, value: string) => void (attributes[name] = value),
      },
    };
    const localStorage = {
      getItem: (key: string) => {
        if (storageThrows) throw new Error("blocked");
        return saved[key] ?? null;
      },
    };
    new Function("document", "localStorage", buildThemeInitScript())(document, localStorage);
    return attributes;
  }

  it("does nothing on a first visit", () => {
    expect(run({})).toEqual({});
  });

  it("applies a theme saved by saveThemePreference", () => {
    const storage = fakeStorage();
    saveThemePreference(storage, "dark");
    const saved = { [STORAGE_KEYS.theme]: storage.getItem(STORAGE_KEYS.theme)! };
    expect(run(saved)).toEqual({ "data-theme": "dark" });
  });

  it("applies high contrast saved by saveHighContrast", () => {
    const storage = fakeStorage();
    saveHighContrast(storage, true);
    const saved = { [STORAGE_KEYS.highContrast]: storage.getItem(STORAGE_KEYS.highContrast)! };
    expect(run(saved)).toEqual({ "data-contrast": "high" });
  });

  it("ignores unknown values, corrupt data and blocked storage", () => {
    expect(run({ [STORAGE_KEYS.theme]: '"purple"' })).toEqual({});
    expect(run({ [STORAGE_KEYS.theme]: "{oops" })).toEqual({});
    expect(run({}, true)).toEqual({});
  });
});
