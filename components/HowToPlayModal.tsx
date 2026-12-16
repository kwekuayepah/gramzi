import { CLUE_SCHEDULE, MAX_GUESSES } from "@/lib/config";
import type { LetterState } from "@/lib/types";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Row } from "./Row";

/** A made-up guess that shows all three colours at once. */
const EXAMPLE = {
  guess: "CHURN",
  result: ["correct", "absent", "present", "absent", "absent"] satisfies LetterState[],
};

const COLOUR_KEY = [
  { swatch: "bg-tile-correct", text: "Right letter, right spot." },
  { swatch: "bg-tile-present", text: "In the word, different spot." },
  { swatch: "bg-tile-absent", text: "Not in the word." },
];

export function HowToPlayModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="How to play" onClose={onClose}>
      <p className="mt-3 text-small">
        Guess today&apos;s tech or startup word in {MAX_GUESSES} tries. Any letters count as a
        guess, so there is no dictionary to argue with.
      </p>

      <div className="mt-4 max-w-board">
        <Row length={EXAMPLE.guess.length} letters={EXAMPLE.guess} result={EXAMPLE.result} animate={false} />
      </div>
      <ul className="mt-3 space-y-2 text-small">
        {COLOUR_KEY.map((item) => (
          <li key={item.text} className="flex items-center gap-2">
            <span className={`size-4 shrink-0 rounded-tile ${item.swatch}`} aria-hidden="true" />
            {item.text}
          </li>
        ))}
      </ul>

      <p className="mt-4 text-small">
        Stuck? A clue unlocks after guess {CLUE_SCHEDULE.hintAfterGuess}, and one letter after
        guess {CLUE_SCHEDULE.letterAfterGuess}. Win or lose, you get a short explainer of the
        word. A new one arrives at midnight UTC.
      </p>

      <Button onClick={onClose} className="mt-6">
        Play
      </Button>
    </Modal>
  );
}
