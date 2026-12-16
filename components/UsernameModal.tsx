"use client";

import { useRef, useState } from "react";
import { checkUsername, saveProfile } from "@/app/actions/account";
import { DISPLAY_NAME_MAX_LENGTH, USERNAME_CHECK_DELAY_MS, USERNAME_MAX_LENGTH } from "@/lib/config";
import type { Profile } from "@/lib/db/queries";
import { normalizeUsername, validateUsername } from "@/lib/usernames";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { Field } from "./Field";
import { Modal } from "./Modal";

type Check =
  | { state: "empty" }
  | { state: "checking" }
  | { state: "available" }
  | { state: "unavailable"; reason: string }
  | { state: "error"; reason: string };

type UsernameModalProps = {
  onSaved: (profile: Profile) => void;
  onClose: () => void;
};

const OFFLINE = "Couldn't check that. Check your connection and try again.";
const TOO_FAST = "Slow down a little, then try again.";

/** The one step after a first sign-in. */
export function UsernameModal({ onSaved, onClose }: UsernameModalProps) {
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [check, setCheck] = useState<Check>({ state: "empty" });
  const [displayNameError, setDisplayNameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Only the answer to the latest keystroke counts.
  const latest = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  function onUsernameChange(raw: string) {
    const value = normalizeUsername(raw);
    setUsername(value);
    window.clearTimeout(timer.current);
    const ticket = ++latest.current;

    if (value === "") {
      setCheck({ state: "empty" });
      return;
    }
    // The format rules need no server, so they answer at once.
    const local = validateUsername(value);
    if (!local.ok) {
      setCheck({ state: "unavailable", reason: local.reason });
      return;
    }

    setCheck({ state: "checking" });
    timer.current = window.setTimeout(async () => {
      let next: Check;
      try {
        const response = await checkUsername(value);
        if (response.status === "available") next = { state: "available" };
        else if (response.status === "unavailable") next = { state: "unavailable", reason: response.reason };
        else if (response.status === "rate-limited") next = { state: "error", reason: TOO_FAST };
        else next = { state: "error", reason: "You've been signed out. Sign in again to continue." };
      } catch {
        next = { state: "error", reason: OFFLINE };
      }
      if (ticket === latest.current) setCheck(next);
    }, USERNAME_CHECK_DELAY_MS);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (saving || check.state === "empty" || check.state === "unavailable") return;

    setSaving(true);
    setDisplayNameError(null);
    window.clearTimeout(timer.current);
    latest.current++;
    try {
      const response = await saveProfile({ username, displayName });
      if (response.status === "ok") {
        onSaved(response.profile);
        return;
      }
      if (response.status === "invalid" && response.field === "displayName") {
        setDisplayNameError(response.reason);
      } else if (response.status === "invalid") {
        setCheck({ state: "unavailable", reason: response.reason });
      } else if (response.status === "rate-limited") {
        setCheck({ state: "error", reason: TOO_FAST });
      } else {
        setCheck({ state: "error", reason: "You've been signed out. Sign in again to continue." });
      }
    } catch {
      setCheck({ state: "error", reason: OFFLINE });
    }
    setSaving(false);
  }

  const message =
    check.state === "checking"
      ? "Checking…"
      : check.state === "available"
        ? `@${username} is yours if you want it.`
        : check.state === "empty"
          ? "3 to 20 characters: lowercase letters, numbers and underscores."
          : check.reason;
  const tone =
    check.state === "available" ? "good" : check.state === "unavailable" || check.state === "error" ? "error" : "neutral";

  return (
    <Modal title="Pick a username" onClose={onClose}>
      <p className="mt-3 text-body">This is how friends will find you.</p>

      <form onSubmit={save} noValidate className="mt-5">
        <div className="flex items-start gap-3">
          <div className="mt-7.5">
            <Avatar username={username || "gramzi"} displayName={displayName} />
          </div>
          <div className="min-w-0 flex-1">
            <Field
              id="username"
              label="Username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={USERNAME_MAX_LENGTH}
              value={username}
              onChange={(event) => onUsernameChange(event.target.value)}
              message={message}
              tone={tone}
              disabled={saving}
            />
          </div>
        </div>

        <Field
          id="display-name"
          label="Display name"
          hint="optional"
          autoComplete="name"
          maxLength={DISPLAY_NAME_MAX_LENGTH}
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          message={displayNameError}
          tone={displayNameError ? "error" : "neutral"}
          disabled={saving}
        />

        <Button type="submit" disabled={saving || check.state !== "available"}>
          {saving ? "Saving…" : "Save username"}
        </Button>
      </form>
    </Modal>
  );
}
