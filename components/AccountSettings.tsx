"use client";

import Link from "next/link";
import { useState } from "react";
import type { Account } from "@/hooks/useAccount";
import { Avatar } from "./Avatar";
import { Button, TextLink } from "./Button";

type AccountSettingsProps = {
  account: Account;
  onSignIn: () => void;
  onPickUsername: () => void;
  onFriends: () => void;
};

/** The account part of Settings: who is signed in, sign out, delete. */
export function AccountSettings({ account, onSignIn, onPickUsername, onFriends }: AccountSettingsProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signOut() {
    setError(null);
    if (!(await account.signOut())) setError("Couldn't sign you out. Check your connection and try again.");
  }

  async function deleteForever() {
    setError(null);
    if (!(await account.remove())) {
      setError("Couldn't delete your account. Check your connection and try again.");
    }
  }

  if (account.status === "guest") {
    return (
      <div>
        <p className="text-small font-medium">Account</p>
        <p className="mt-1 text-caption text-muted">
          You&apos;re playing as a guest. Sign in to save your streak across devices.
        </p>
        <Button variant="secondary" className="mt-3" onClick={onSignIn}>
          Sign in
        </Button>
      </div>
    );
  }

  if (account.status === "loading") {
    return (
      <div>
        <p className="text-small font-medium">Account</p>
        <p className="mt-1 text-caption text-muted">Loading your account…</p>
      </div>
    );
  }

  const { profile, email } = account;

  return (
    <div>
      <p className="text-small font-medium">Account</p>

      <div className="mt-3 flex items-center gap-3">
        {profile && <Avatar username={profile.username} displayName={profile.displayName} />}
        <div className="min-w-0">
          {profile ? (
            <p className="truncate text-body font-medium">
              {profile.displayName ?? `@${profile.username}`}
            </p>
          ) : (
            <TextLink onClick={onPickUsername}>Pick a username</TextLink>
          )}
          <p className="truncate text-caption text-muted">
            {profile?.displayName ? `@${profile.username}` : email}
            {profile?.displayName && email ? ` · ${email}` : ""}
          </p>
        </div>
      </div>

      {account.status === "offline" && (
        <p className="mt-3 text-caption text-muted">
          Can&apos;t reach the server right now. Keep playing: your results will sync when it&apos;s
          back.
        </p>
      )}

      {confirmingDelete ? (
        <div className="mt-4 rounded-card border border-border p-4">
          <p className="text-small font-medium">Delete your account?</p>
          <p className="mt-1 text-caption text-muted">
            This permanently deletes your account, your username and every saved result. It
            can&apos;t be undone.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => setConfirmingDelete(false)} disabled={account.leaving}>
              Keep it
            </Button>
            <Button
              variant="secondary"
              className="border-error text-error"
              onClick={deleteForever}
              disabled={account.leaving}
            >
              {account.leaving ? "Deleting…" : "Delete forever"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {profile && (
            <Button variant="secondary" onClick={onFriends} disabled={account.leaving}>
              Friends
            </Button>
          )}
          <Button variant="secondary" onClick={signOut} disabled={account.leaving}>
            {account.leaving ? "Signing out…" : "Sign out"}
          </Button>
          <div className="flex items-center justify-between gap-4">
            <TextLink className="text-error" onClick={() => setConfirmingDelete(true)}>
              Delete my account
            </TextLink>
            <Link href="/privacy" className="rounded-key text-caption text-muted underline underline-offset-4">
              Privacy
            </Link>
          </div>
        </div>
      )}

      <p role="alert" className="mt-2 min-h-5 text-caption text-error">
        {error}
      </p>
    </div>
  );
}
