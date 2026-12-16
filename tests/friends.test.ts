import { describe, expect, it } from "vitest";
import {
  buildInviteText,
  buildInviteUrl,
  describeStreak,
  describeToday,
  getInviteOrigin,
  parseInvite,
  sortFriends,
  summarizeFriend,
  type FriendSummary,
} from "@/lib/friends";
import type { GameResult } from "@/lib/results";
import { loadPendingInvite, savePendingInvite, type StorageLike } from "@/lib/storage";

const win = (puzzleNumber: number, guesses = 3): GameResult => ({ puzzleNumber, won: true, guesses, nudgesUsed: 0 });
const loss = (puzzleNumber: number): GameResult => ({ puzzleNumber, won: false, guesses: null, nudgesUsed: 2 });
const profile = { username: "pivot_queen", displayName: "Ama Mensah" };

function fakeStorage(): StorageLike {
  const data = new Map<string, string>();
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => void data.set(key, value) };
}

describe("summarizeFriend", () => {
  it("shows the streak and today's win", () => {
    expect(summarizeFriend(profile, [win(4), win(5), win(6, 2)], 6)).toEqual({
      username: "pivot_queen",
      displayName: "Ama Mensah",
      currentStreak: 3,
      today: { won: true, guesses: 2 },
    });
  });

  it("shows a loss today, which also ends the streak", () => {
    const summary = summarizeFriend(profile, [win(4), win(5), loss(6)], 6);
    expect(summary.currentStreak).toBe(0);
    expect(summary.today).toEqual({ won: false, guesses: null });
  });

  it("keeps the streak while today is still unplayed", () => {
    const summary = summarizeFriend(profile, [win(4), win(5)], 6);
    expect(summary.currentStreak).toBe(2);
    expect(summary.today).toBeNull();
  });

  it("copes with a friend who has never played", () => {
    expect(summarizeFriend({ username: "newbie", displayName: null }, [], 6)).toEqual({
      username: "newbie",
      displayName: null,
      currentStreak: 0,
      today: null,
    });
  });

  it("exposes nothing beyond name, streak and today", () => {
    const summary = summarizeFriend(profile, [win(1), loss(2), win(3)], 3);
    expect(Object.keys(summary).sort()).toEqual(["currentStreak", "displayName", "today", "username"]);
  });
});

describe("sortFriends", () => {
  const friend = (username: string, currentStreak: number, today: FriendSummary["today"]): FriendSummary => ({
    username,
    displayName: null,
    currentStreak,
    today,
  });

  it("puts the longest streak first", () => {
    const sorted = sortFriends([friend("a", 1, null), friend("b", 9, null), friend("c", 4, null)]);
    expect(sorted.map((f) => f.username)).toEqual(["b", "c", "a"]);
  });

  it("breaks ties by today's result, then by name", () => {
    const sorted = sortFriends([
      friend("zed", 2, null),
      friend("amy", 2, null),
      friend("lost", 2, { won: false, guesses: null }),
      friend("slow", 2, { won: true, guesses: 5 }),
      friend("fast", 2, { won: true, guesses: 2 }),
    ]);
    expect(sorted.map((f) => f.username)).toEqual(["fast", "slow", "lost", "amy", "zed"]);
  });

  it("does not change the list it was given", () => {
    const input = [friend("a", 1, null), friend("b", 2, null)];
    sortFriends(input);
    expect(input.map((f) => f.username)).toEqual(["a", "b"]);
  });
});

describe("the words shown for a friend", () => {
  const base = { username: "x_y", displayName: null };

  it("describes today without giving the word away", () => {
    expect(describeToday({ ...base, currentStreak: 1, today: { won: true, guesses: 3 } }, 6)).toBe("Solved in 3 of 6");
    expect(describeToday({ ...base, currentStreak: 0, today: { won: false, guesses: null } }, 6)).toBe("Missed today's");
    expect(describeToday({ ...base, currentStreak: 2, today: null }, 6)).toBe("Not played yet");
  });

  it("describes the streak", () => {
    expect(describeStreak({ ...base, currentStreak: 5, today: null })).toBe("5-day streak");
    expect(describeStreak({ ...base, currentStreak: 1, today: null })).toBe("1-day streak");
    expect(describeStreak({ ...base, currentStreak: 0, today: null })).toBe("No streak");
  });
});

describe("invite links", () => {
  it("builds a link on whatever address the site is on", () => {
    expect(buildInviteUrl("pivot_queen", "https://gramzi.app")).toBe("https://gramzi.app/?invite=pivot_queen");
    expect(buildInviteUrl("pivot_queen", "http://localhost:3000/")).toBe("http://localhost:3000/?invite=pivot_queen");
  });

  it("always points at the real site, except in local development", () => {
    expect(getInviteOrigin("https://gramzi.app")).toBe("https://gramzi.app");
    expect(getInviteOrigin("https://gramzi.vercel.app")).toBe("https://gramzi.app");
    expect(getInviteOrigin("https://www.gramzi.app")).toBe("https://gramzi.app");
    expect(getInviteOrigin("https://gramzi-abc123-preview.vercel.app")).toBe("https://gramzi.app");
    expect(getInviteOrigin("http://localhost:3000")).toBe("http://localhost:3000");
    expect(getInviteOrigin("http://127.0.0.1:3000")).toBe("http://127.0.0.1:3000");
    expect(getInviteOrigin("not a url")).toBe("https://gramzi.app");
  });

  it("puts the link at the end of the share message", () => {
    const text = buildInviteText("pivot_queen", "https://gramzi.app");
    expect(text.split("\n").at(-1)).toBe("https://gramzi.app/?invite=pivot_queen");
    expect(text).not.toContain("!");
  });

  it("reads back what it wrote", () => {
    const url = new URL(buildInviteUrl("pivot_queen", "https://gramzi.app"));
    expect(parseInvite(url.search)).toBe("pivot_queen");
  });

  it("tidies case and spacing", () => {
    expect(parseInvite("?invite=Pivot_Queen")).toBe("pivot_queen");
    expect(parseInvite("?signed-in=1&invite=dev_ops")).toBe("dev_ops");
  });

  it("ignores links with no invite, or with something that cannot be a username", () => {
    expect(parseInvite("")).toBeNull();
    expect(parseInvite("?signed-in=1")).toBeNull();
    expect(parseInvite("?invite=")).toBeNull();
    expect(parseInvite("?invite=ab")).toBeNull();
    expect(parseInvite("?invite=<script>alert(1)</script>")).toBeNull();
    expect(parseInvite("?invite=admin")).toBeNull();
    expect(parseInvite(`?invite=${"x".repeat(40)}`)).toBeNull();
  });
});

describe("a pending invite on the device", () => {
  it("is remembered until it is cleared", () => {
    const storage = fakeStorage();
    expect(loadPendingInvite(storage)).toBeNull();
    savePendingInvite(storage, "pivot_queen");
    expect(loadPendingInvite(storage)).toBe("pivot_queen");
    savePendingInvite(storage, null);
    expect(loadPendingInvite(storage)).toBeNull();
  });

  it("ignores tampered values and missing storage", () => {
    const storage = fakeStorage();
    storage.setItem("gramzi:v1:pending-invite", JSON.stringify("<img src=x>"));
    expect(loadPendingInvite(storage)).toBeNull();
    expect(loadPendingInvite(null)).toBeNull();
    expect(() => savePendingInvite(null, "abc")).not.toThrow();
  });
});
