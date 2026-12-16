"use client";

import { useEffect, useState } from "react";
import { getFriends, removeFriend } from "@/app/actions/account";
import { MAX_GUESSES, TOAST_MS } from "@/lib/config";
import {
  buildInviteText,
  buildInviteUrl,
  describeStreak,
  describeToday,
  getInviteOrigin,
  type FriendSummary,
} from "@/lib/friends";
import { deliverShare } from "@/lib/share";
import { Avatar } from "./Avatar";
import { Button, TextLink } from "./Button";
import { Modal } from "./Modal";

type FriendsModalProps = {
  /** The signed-in player's own username: it is what the invite link carries. */
  username: string;
  onClose: () => void;
};

type Load =
  | { state: "loading" }
  | { state: "ready"; friends: FriendSummary[] }
  | { state: "error"; reason: string };

type InviteState = "idle" | "copied" | "failed";

const OFFLINE = "Couldn't load your friends. Check your connection and try again.";
const TOO_FAST = "Slow down a little, then try again.";
const SIGNED_OUT = "You've been signed out. Sign in again to see your friends.";

async function loadFriends(): Promise<Load> {
  try {
    const response = await getFriends();
    if (response.status === "ok") return { state: "ready", friends: response.friends };
    return { state: "error", reason: response.status === "rate-limited" ? TOO_FAST : SIGNED_OUT };
  } catch {
    return { state: "error", reason: OFFLINE };
  }
}

/** Invite people, and see how the ones who joined are doing. */
export function FriendsModal({ username, onClose }: FriendsModalProps) {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [inviteState, setInviteState] = useState<InviteState>("idle");
  /** The friend whose "Remove" was tapped, awaiting a second tap. */
  const [confirming, setConfirming] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    void loadFriends().then((next) => {
      if (current) setLoad(next);
    });
    return () => {
      current = false;
    };
  }, []);

  async function retry() {
    setLoad({ state: "loading" });
    setLoad(await loadFriends());
  }

  async function invite() {
    const outcome = await deliverShare(buildInviteText(username, getInviteOrigin(window.location.origin)), {
      share: typeof navigator.share === "function" ? (data) => navigator.share(data) : undefined,
      copy: navigator.clipboard ? (text) => navigator.clipboard.writeText(text) : undefined,
    });
    if (outcome === "copied") {
      setInviteState("copied");
      window.setTimeout(() => setInviteState("idle"), TOAST_MS);
    } else if (outcome === "failed") {
      setInviteState("failed");
    }
  }

  async function remove(friend: string) {
    setRemoving(true);
    setRemoveError(null);
    try {
      const response = await removeFriend(friend);
      if (response.status !== "ok") throw new Error(response.status);
      setLoad((current) =>
        current.state === "ready"
          ? { state: "ready", friends: current.friends.filter((entry) => entry.username !== friend) }
          : current,
      );
      setConfirming(null);
    } catch {
      setRemoveError("Couldn't remove them. Check your connection and try again.");
    }
    setRemoving(false);
  }

  return (
    <Modal title="Friends" onClose={onClose}>
      <div className="relative mt-4">
        {inviteState === "copied" && (
          <p
            role="status"
            className="animate-toast absolute -top-10 left-1/2 -translate-x-1/2 rounded-button bg-text px-3 py-1.5 text-caption whitespace-nowrap text-bg"
          >
            Link copied
          </p>
        )}
        <Button onClick={invite}>Invite a friend</Button>
        <p className="mt-2 text-center text-caption text-muted">
          Send your link. Once they sign in, you&apos;re connected.
        </p>
        {inviteState === "failed" && (
          <div className="mt-3">
            <p className="text-small text-muted">Sharing was blocked. Copy your link from here.</p>
            <input
              readOnly
              aria-label="Your invite link"
              value={buildInviteUrl(username, getInviteOrigin(window.location.origin))}
              onFocus={(event) => event.currentTarget.select()}
              className="mt-2 h-12 w-full rounded-button border border-border bg-bg px-3 text-small"
            />
          </div>
        )}
      </div>

      <div className="mt-5 min-h-24 border-t border-border pt-4" aria-live="polite">
        {load.state === "loading" && <p className="text-small text-muted">Loading your friends…</p>}

        {load.state === "error" && (
          <div>
            <p className="text-small text-error">{load.reason}</p>
            <Button variant="secondary" className="mt-3" onClick={retry}>
              Try again
            </Button>
          </div>
        )}

        {load.state === "ready" && load.friends.length === 0 && (
          <p className="text-small text-muted">
            Nobody here yet. Friends see your username, your streak and how you did today, and you
            see theirs.
          </p>
        )}

        {load.state === "ready" && load.friends.length > 0 && (
          <ul className="space-y-4">
            {load.friends.map((friend) => (
              <li key={friend.username}>
                <div className="flex items-center gap-3">
                  <Avatar username={friend.username} displayName={friend.displayName} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body font-medium">
                      {friend.displayName ?? `@${friend.username}`}
                    </p>
                    <p className="truncate text-caption text-muted">
                      {describeStreak(friend)} · {describeToday(friend, MAX_GUESSES)}
                    </p>
                  </div>
                  {confirming !== friend.username && (
                    <TextLink
                      className="shrink-0 text-muted!"
                      aria-label={`Remove ${friend.displayName ?? friend.username}`}
                      onClick={() => {
                        setConfirming(friend.username);
                        setRemoveError(null);
                      }}
                    >
                      Remove
                    </TextLink>
                  )}
                </div>

                {confirming === friend.username && (
                  <div className="mt-2 rounded-card border border-border p-3">
                    <p className="text-caption text-muted">
                      Remove @{friend.username}? You&apos;ll stop seeing each other&apos;s results.
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <Button variant="secondary" onClick={() => setConfirming(null)} disabled={removing}>
                        Keep
                      </Button>
                      <Button
                        variant="secondary"
                        className="border-error text-error"
                        onClick={() => remove(friend.username)}
                        disabled={removing}
                      >
                        {removing ? "Removing…" : "Remove"}
                      </Button>
                    </div>
                    {removeError && (
                      <p role="alert" className="mt-2 text-caption text-error">
                        {removeError}
                      </p>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
