import type { Metadata } from "next";
import Link from "next/link";
import { LogoWordmark } from "@/components/LogoWordmark";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Gramzi stores about you, why, and how to delete it.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-page px-4 pb-16">
      <header className="flex h-14 items-center border-b border-border">
        <Link href="/" aria-label="Gramzi, back to the game" className="rounded-key">
          <LogoWordmark size={24} />
        </Link>
      </header>

      <main className="mt-8 space-y-8">
        <div>
          <h1 className="font-display text-h1">Privacy</h1>
          <p className="mt-3 text-body">
            The short version: you can play Gramzi without an account, we store very little if you
            make one, and we never sell it.
          </p>
        </div>

        <section>
          <h2 className="font-display text-h2">If you play as a guest</h2>
          <p className="mt-2 text-body">
            Nothing about you is sent to us. Your guesses, stats and settings are kept in your
            browser, on your device. Clearing your browser data removes them.
          </p>
        </section>

        <section>
          <h2 className="font-display text-h2">If you make an account</h2>
          <p className="mt-2 text-body">We store three things:</p>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-body">
            <li>
              <span className="font-medium">Your email address</span>, so you can sign in. If you
              sign in with Google, Google also tells us your name and profile picture address; we
              don&apos;t show either.
            </li>
            <li>
              <span className="font-medium">Your username</span> and, if you add one, your display
              name, so friends can recognise you.
            </li>
            <li>
              <span className="font-medium">Your game results</span>: for each daily puzzle,
              whether you solved it, in how many guesses, how many clues you used, and when. This
              is what keeps your streak the same on every device. We don&apos;t store the guesses
              themselves.
            </li>
          </ul>
          <p className="mt-3 text-body">
            While you are signed in we also keep a record of the session, which includes your IP
            address and browser type. It is used to keep you signed in and to stop abuse, such as
            someone hammering the sign-in page.
          </p>
        </section>

        <section>
          <h2 className="font-display text-h2">Friends</h2>
          <p className="mt-2 text-body">
            You become friends with someone when one of you opens the other&apos;s invite link and
            signs in. Friends can see three things about each other: username and display name,
            current streak, and whether today&apos;s puzzle was solved and in how many guesses.
            Nobody else can see any of it, and your email address is never shown to anyone. You
            can remove a friend at any time from the Friends list, which ends it for both of you.
          </p>
          <p className="mt-2 text-body">
            Your invite link contains your username. Anyone who has the link can become your
            friend, so share it with people you want to play with.
          </p>
        </section>

        <section>
          <h2 className="font-display text-h2">What we don&apos;t do</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-body">
            <li>We never sell your data, or give it to advertisers.</li>
            <li>We don&apos;t use advertising or tracking cookies.</li>
            <li>We don&apos;t ask for your password. Sign-in is by Google or a link sent to your email.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-h2">Cookies</h2>
          <p className="mt-2 text-body">
            Guests get none. If you sign in, we set the cookies needed to keep you signed in, and
            nothing else.
          </p>
        </section>

        <section>
          <h2 className="font-display text-h2">Who helps us run this</h2>
          <p className="mt-2 text-body">
            A few companies process data for us so the site can work: our web host, our database
            host, Google if you choose to sign in with Google, and an email service that delivers
            sign-in links. They handle your data only to provide that service.
          </p>
        </section>

        <section>
          <h2 className="font-display text-h2">Deleting your account</h2>
          <p className="mt-2 text-body">
            Open Settings in the game and choose &quot;Delete my account&quot;. That permanently
            deletes your account, your username and all your saved results, straight away. It
            can&apos;t be undone.
          </p>
        </section>

        <p>
          <Link href="/" className="rounded-key text-body text-link underline underline-offset-4">
            Back to the game
          </Link>
        </p>
      </main>
    </div>
  );
}
