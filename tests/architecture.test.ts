import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");

function sourceFiles(dir: string, recursive: boolean): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(join(ROOT, path)).isDirectory()) return recursive ? sourceFiles(path, true) : [];
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

/** Every import in a file, as [whole statement, module name]. */
function importsOf(path: string): [string, string][] {
  const source = readFileSync(join(ROOT, path), "utf8");
  const found: [string, string][] = [];
  for (const match of source.matchAll(/^\s*(import|export)\s[^;]*?from\s+["']([^"']+)["']/gm)) {
    found.push([match[0].trim(), match[2]]);
  }
  for (const match of source.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)) {
    found.push([match[0], match[1]]);
  }
  return found;
}

const SERVER_PACKAGES = /^(better-auth|drizzle-orm|drizzle-kit|postgres)(\/|$)/;
const isDbOrAuth = (module: string) => /(^|\/)(db|auth)(\/|$)/.test(module.replace(/^@\/lib\//, "./"));

describe("where code is allowed to reach", () => {
  it("finds the files it is meant to check", () => {
    expect(sourceFiles("lib", false).length).toBeGreaterThan(10);
    expect(sourceFiles("lib/db", true).length).toBeGreaterThan(2);
    expect(sourceFiles("components", true).length).toBeGreaterThan(10);
  });

  it("keeps game logic free of database and auth code", () => {
    // The top level of lib/ is the game. lib/db and lib/auth sit beside it.
    const offenders = sourceFiles("lib", false).flatMap((file) =>
      importsOf(file)
        .filter(([, module]) => isDbOrAuth(module) || SERVER_PACKAGES.test(module))
        .map(([statement]) => `${file}: ${statement}`),
    );
    expect(offenders).toEqual([]);
  });

  it("keeps the validation library out of everything the browser loads", () => {
    const allowed = ["lib/results-schema.ts"];
    const offenders = [...sourceFiles("lib", false), ...sourceFiles("components", true), ...sourceFiles("hooks", true)]
      .filter((file) => !allowed.includes(file))
      .flatMap((file) =>
        importsOf(file)
          .filter(([, module]) => /^zod(\/|$)/.test(module) || module.endsWith("results-schema"))
          .map(([statement]) => `${file}: ${statement}`),
      );
    expect(offenders).toEqual([]);
  });

  it("never lets the browser import the database or the auth server, only their types", () => {
    const offenders = [...sourceFiles("components", true), ...sourceFiles("hooks", true)].flatMap((file) =>
      importsOf(file)
        .filter(
          ([statement, module]) =>
            (/lib\/db(\/|$)/.test(module) || /lib\/auth\/(server|session|email)$/.test(module) || SERVER_PACKAGES.test(module)) &&
            !statement.startsWith("import type"),
        )
        .map(([statement]) => `${file}: ${statement}`),
    );
    expect(offenders).toEqual([]);
  });

  it("reaches the database only from lib/db, lib/auth and the server actions", () => {
    const everywhere = [...sourceFiles("app", true), ...sourceFiles("components", true), ...sourceFiles("hooks", true)];
    const offenders = everywhere
      .filter((file) => !file.startsWith("app/actions/") && !file.startsWith("app/api/"))
      .flatMap((file) =>
        importsOf(file)
          .filter(([statement, module]) => /lib\/db(\/|$)/.test(module) && !statement.startsWith("import type"))
          .map(([statement]) => `${file}: ${statement}`),
      );
    expect(offenders).toEqual([]);
  });
});
