import { CLUE_SCHEDULE, MAX_GUESSES } from "@/lib/config";
import type { LetterState } from "@/lib/types";
import { Modal } from "./Modal";
import { Row } from "./Row";

/** A made-up guess that shows all three colours at once. */
const EXAMPLE = {
  guess: "CHURN",
  result: ["correct", "absent", "present", "absent", "absent"] satisfies LetterState[],
};

const COLOUR_KEY = [
  { swatch: "bg-correct", text: "Right letter, right spot." },
  { swatch: "bg-present", text: "In the word, but in a different spot." },
  { swatch: "bg-absent", text: "Not in the word." },
];

export function HowToPlayModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="How to play" onClose={onClose}>
      <p className="mt-3 text-sm leading-relaxed">
        Guess today&apos;s tech or startup word in {MAX_GUESSES} tries. You&apos;re told its
        length and category up front, and any letters count as a guess. No dictionary police.
      </p>

      <div className="mx-auto mt-4 max-w-64">
        <Row length={EXAMPLE.guess.length} letters={EXAMPLE.guess} result={EXAMPLE.result} />
      </div>
      <ul className="mt-3 space-y-1.5 text-sm">
        {COLOUR_KEY.map((item) => (
          <li key={item.text} className="flex items-center gap-2">
            <span className={`size-4 shrink-0 rounded ${item.swatch}`} aria-hidden="true" />
            {item.text}
          </li>
        ))}
      </ul>

      <h3 className="mt-5 text-xs font-semibold tracking-wide text-ink/50 uppercase">Clues</h3>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed">
        <li>After guess {CLUE_SCHEDULE.hintAfterGuess}, you get a one-line clue.</li>
        <li>After guess {CLUE_SCHEDULE.letterAfterGuess}, one letter is revealed.</li>
      </ul>

      <p className="mt-4 text-sm leading-relaxed">
        Win or lose, you&apos;ll get a short explainer of the word, so you can nod along
        in the next meeting and actually mean it. A new word drops every day at midnight UTC.
      </p>

      <button
        type="button"
        onClick={onClose}
        className="mt-5 w-full rounded-xl bg-accent px-4 py-3 font-semibold text-white transition-transform active:scale-[0.98]"
      >
        Let&apos;s play
      </button>
    </Modal>
  );
}
