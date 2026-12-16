"use client";

import Link from "next/link";
import { useState } from "react";
import type { AuthOptions } from "@/lib/auth/config";
import { SIGN_IN_RETURN } from "@/lib/config";
import { getBrowserStorage, setAccountHint } from "@/lib/storage";
import { Button, TextLink } from "./Button";
import { Field } from "./Field";
import { Modal } from "./Modal";

type AuthModalProps = {
  options: AuthOptions;
  /** Username of the friend whose invite link brought this visitor here, if any. */
  invitedBy?: string | null;
  onClose: () => void;
  /** "Not now": close, and do not ask again for a while. */
  onNotNow: () => void;
};

type Step = "idle" | "google" | "sending" | "sent";

const RETURN_TO = {
  callbackURL: SIGN_IN_RETURN.successUrl,
  newUserCallbackURL: SIGN_IN_RETURN.successUrl,
  errorCallbackURL: SIGN_IN_RETURN.errorUrl,
};

function explain(error: { status?: number } | null | undefined): string {
  if (error?.status === 429) return "Too many tries. Wait a minute, then try again.";
  return "That didn't work. Check your connection and try again.";
}

/** Sign in or sign up: the two are the same step. Never required to play. */
export function AuthModal({ options, invitedBy, onClose, onNotNow }: AuthModalProps) {
  const [step, setStep] = useState<Step>("idle");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const busy = step === "google" || step === "sending";

  async function continueWithGoogle() {
    setStep("google");
    setError(null);
    try {
      const { authClient } = await import("@/lib/auth/client");
      const result = await authClient.signIn.social({ provider: "google", ...RETURN_TO });
      if (result.error) throw result.error;
      // On success the browser is already on its way to Google.
    } catch (caught) {
      setStep("idle");
      setError(explain(caught as { status?: number }));
    }
  }

  async function emailLink(event: React.FormEvent) {
    event.preventDefault();
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) {
      setError("That email doesn't look right.");
      return;
    }
    setStep("sending");
    setError(null);
    try {
      const { authClient } = await import("@/lib/auth/client");
      const result = await authClient.signIn.magicLink({ email: address, ...RETURN_TO });
      if (result.error) throw result.error;
      // The link may be opened in this browser later; make sure the page checks in.
      setAccountHint(getBrowserStorage(), true);
      setStep("sent");
    } catch (caught) {
      setStep("idle");
      setError(explain(caught as { status?: number }));
    }
  }

  if (step === "sent") {
    return (
      <Modal title="Check your inbox" onClose={onClose}>
        <p className="mt-3 text-body">
          We sent a sign-in link to <span className="font-medium">{email.trim()}</span>. It works
          once and expires in 5 minutes.
        </p>
        <Button className="mt-5" onClick={onClose}>
          Back to the game
        </Button>
      </Modal>
    );
  }

  return (
    <Modal title={invitedBy ? "Join your friend" : "Save your streak"} onClose={onClose}>
      <p className="mt-3 text-body">
        {invitedBy
          ? `Sign in to connect with @${invitedBy}. Your progress so far comes with you.`
          : "Save your streak and play with friends. Your progress so far comes with you."}
      </p>

      <div className="mt-5 space-y-5">
        {options.google && (
          <Button onClick={continueWithGoogle} disabled={busy}>
            {step === "google" ? "Opening Google…" : "Continue with Google"}
          </Button>
        )}

        {options.magicLink && (
          <form onSubmit={emailLink} noValidate>
            <Field
              id="sign-in-email"
              label={options.google ? "Or use your email" : "Your email"}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={busy}
            />
            <Button
              type="submit"
              variant={options.google ? "secondary" : "primary"}
              disabled={busy}
            >
              {step === "sending" ? "Sending…" : "Email me a sign-in link"}
            </Button>
          </form>
        )}
      </div>

      <p role="alert" className="mt-3 min-h-5 text-caption text-error">
        {error}
      </p>

      <div className="mt-2 flex items-center justify-between gap-4">
        <TextLink onClick={onNotNow}>Not now</TextLink>
        <Link href="/privacy" className="rounded-key text-caption text-muted underline underline-offset-4">
          What we store
        </Link>
      </div>
    </Modal>
  );
}
