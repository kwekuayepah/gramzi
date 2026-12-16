import { KEYBOARD_ROWS } from "@/lib/config";
import type { KeyboardState, LetterState } from "@/lib/types";

const KEY_BASE =
  "flex h-[min(3.25rem,7.2dvh)] items-center justify-center rounded-md font-semibold uppercase select-none touch-manipulation transition-colors active:scale-95";

const STATE_CLASSES: Record<LetterState, string> = {
  correct: "bg-correct text-on-tile",
  present: "bg-present text-on-tile",
  absent: "bg-absent/45 text-ink/55",
};

const STATE_LABELS: Record<LetterState, string> = {
  correct: "correct",
  present: "in the word",
  absent: "not in the word",
};

type KeyboardProps = {
  keyboardState: KeyboardState;
  onLetter: (letter: string) => void;
  onEnter: () => void;
  onBackspace: () => void;
};

export function Keyboard({ keyboardState, onLetter, onEnter, onBackspace }: KeyboardProps) {
  const lastRow = KEYBOARD_ROWS.length - 1;

  return (
    <div data-game-keyboard className="mx-auto grid w-full max-w-lg gap-1.5" aria-label="Keyboard">
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={row} className="flex justify-center gap-1 sm:gap-1.5">
          {rowIndex === lastRow && (
            <button type="button" onClick={onEnter} className={`${KEY_BASE} bg-key px-3 text-xs text-ink`}>
              Enter
            </button>
          )}
          {row.split("").map((letter) => {
            const state = keyboardState[letter];
            return (
              <button
                key={letter}
                type="button"
                onClick={() => onLetter(letter)}
                aria-label={state ? `${letter}, ${STATE_LABELS[state]}` : letter}
                className={`${KEY_BASE} min-w-0 flex-1 text-base ${state ? STATE_CLASSES[state] : "bg-key text-ink"}`}
              >
                {letter}
              </button>
            );
          })}
          {rowIndex === lastRow && (
            <button
              type="button"
              onClick={onBackspace}
              aria-label="Backspace"
              className={`${KEY_BASE} bg-key px-3 text-lg text-ink`}
            >
              ⌫
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
