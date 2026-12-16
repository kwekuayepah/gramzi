import { describe, expect, it } from "vitest";
import {
  AVATAR_TONE_COUNT,
  getAvatarTone,
  getInitials,
  normalizeUsername,
  RESERVED_USERNAMES,
  validateDisplayName,
  validateUsername,
} from "@/lib/usernames";

const reasonFor = (input: unknown) => {
  const check = validateUsername(input);
  return check.ok ? null : check.reason;
};

describe("validateUsername", () => {
  it.each(["abc", "kweku", "dev_ops", "a1b2c3", "x".repeat(20), "___a", "2fast"])(
    "accepts %s",
    (name) => {
      expect(validateUsername(name)).toEqual({ ok: true, username: name });
    },
  );

  it("trims and lowercases before checking", () => {
    expect(normalizeUsername("  PivotQueen ")).toBe("pivotqueen");
    expect(validateUsername("  PivotQueen ")).toEqual({ ok: true, username: "pivotqueen" });
  });

  it("rejects names that are too short or too long", () => {
    expect(reasonFor("ab")).toBe("Use at least 3 characters.");
    expect(reasonFor("")).toBe("Use at least 3 characters.");
    expect(reasonFor("x".repeat(21))).toBe("Keep it to 20 characters or fewer.");
  });

  it.each(["has space", "dash-ed", "dot.ted", "emoji🙂x", "naïve", "semi;colon", "a@b", "tab\tx"])(
    "rejects characters outside a-z, 0-9 and underscore: %s",
    (name) => {
      expect(reasonFor(name)).toBe("Use only lowercase letters, numbers and underscores.");
    },
  );

  it("rejects things that are not text", () => {
    for (const input of [null, undefined, 42, {}, ["abc"]]) {
      expect(validateUsername(input).ok).toBe(false);
    }
  });

  it("rejects every reserved name, in any case", () => {
    for (const name of RESERVED_USERNAMES) {
      if (name.length < 3) continue;
      expect(reasonFor(name)).toBe("That one is reserved. Try another.");
      expect(reasonFor(name.toUpperCase())).toBe("That one is reserved. Try another.");
    }
  });

  it("rejects reserved names dressed up with digits or underscores", () => {
    expect(validateUsername("adm1n").ok).toBe(false);
    expect(validateUsername("gramz1").ok).toBe(false);
    expect(validateUsername("_admin_").ok).toBe(false);
  });

  it("rejects offensive names, including disguised ones", () => {
    for (const name of ["shithead", "sh1thead", "f_u_c_k", "big_d1ck", "xnazix"]) {
      expect(reasonFor(name)).toBe("That one isn't allowed. Try another.");
    }
  });

  it("does not block innocent words that merely contain a short rude one", () => {
    for (const name of ["class_act", "assistant", "cumulus", "essex_dev", "titanic", "analyst"]) {
      expect(validateUsername(name)).toEqual({ ok: true, username: name });
    }
  });
});

describe("validateDisplayName", () => {
  it("is optional", () => {
    expect(validateDisplayName(undefined)).toEqual({ ok: true, displayName: null });
    expect(validateDisplayName(null)).toEqual({ ok: true, displayName: null });
    expect(validateDisplayName("   ")).toEqual({ ok: true, displayName: null });
  });

  it("tidies up spacing", () => {
    expect(validateDisplayName("  Ama   Mensah ")).toEqual({ ok: true, displayName: "Ama Mensah" });
  });

  it("allows names in any script", () => {
    expect(validateDisplayName("Zoë Ångström")).toEqual({ ok: true, displayName: "Zoë Ångström" });
  });

  it("rejects names that are too long, rude, or not text", () => {
    expect(validateDisplayName("x".repeat(41)).ok).toBe(false);
    expect(validateDisplayName("Total Shithead").ok).toBe(false);
    expect(validateDisplayName(7).ok).toBe(false);
  });
});

describe("avatar", () => {
  it("takes initials from the display name when there is one", () => {
    expect(getInitials("pivotqueen", "Ama Mensah")).toBe("AM");
    expect(getInitials("pivotqueen", "Ama Serwaa Mensah")).toBe("AM");
    expect(getInitials("pivotqueen", "Ama")).toBe("AM");
  });

  it("falls back to the username", () => {
    expect(getInitials("pivotqueen")).toBe("PI");
    expect(getInitials("dev_ops", null)).toBe("DO");
    expect(getInitials("_x_", "")).toBe("X");
  });

  it("always gives the same colour to the same username", () => {
    expect(getAvatarTone("pivotqueen")).toBe(getAvatarTone("pivotqueen"));
    for (const name of ["a", "pivotqueen", "dev_ops", "zzzzzzzzzzzzzzzzzzzz"]) {
      const tone = getAvatarTone(name);
      expect(tone).toBeGreaterThanOrEqual(0);
      expect(tone).toBeLessThan(AVATAR_TONE_COUNT);
    }
  });
});
