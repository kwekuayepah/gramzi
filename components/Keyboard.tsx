import { KEYBOARD_ROWS } from "@/lib/config";
import type { KeyboardState, LetterState } from "@/lib/types";
import { BackspaceIcon } from "./icons";

export type KeyLook = LetterState | "unused";

/** The semantic key classes from app/globals.css. */
const LOOK_CLASSES: Record<KeyLook, string> = {
  unused: "key-unused",
  correct: "key-correct",
  present: "key-present",
  absent: "key-absent",
};

const STATE_LABELS: Record<LetterState, string> = {
  correct: "correct",
  present: "in the word",
  absent: "not in the word",
};

type KeyProps = React.ComponentProps<"button"> & {
  look?: KeyLook;
  /** Enter and backspace are wider and use the smaller caption size. */
  wide?: boolean;
};

export function Key({ look = "unused", wide = false, className = "", ...props }: KeyProps) {
  return (
    <button
      type="button"
      {...props}
      className={`key min-w-0 transition-[scale] active:scale-95 ${LOOK_CLASSES[look]} ${wide ? "flex-[1.5] text-caption" : "flex-1 text-body"} ${className}`}
    />
  );
}

type KeyboardProps = {
  keyboardState: KeyboardState;
  onLetter: (letter: string) => void;
  onEnter: () => void;
  onBackspace: () => void;
  /** Shown but inert, while the page is still loading. */
  disabled?: boolean;
};

export function Keyboard({
  keyboardState,
  onLetter,
  onEnter,
  onBackspace,
  disabled = false,
}: KeyboardProps) {
  const lastRow = KEYBOARD_ROWS.length - 1;

  return (
    <div data-game-keyboard className="grid w-full gap-1.5" aria-label="Keyboard">
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={row} className="flex justify-center gap-1 sm:gap-1.5">
          {rowIndex === lastRow && (
            <Key wide onClick={onEnter} disabled={disabled}>
              Enter
            </Key>
          )}
          {row.split("").map((letter) => {
            const state = keyboardState[letter];
            return (
              <Key
                key={letter}
                look={state ?? "unused"}
                onClick={() => onLetter(letter)}
                disabled={disabled}
                aria-label={state ? `${letter}, ${STATE_LABELS[state]}` : letter}
              >
                {letter}
              </Key>
            );
          })}
          {rowIndex === lastRow && (
            <Key wide onClick={onBackspace} disabled={disabled} aria-label="Backspace">
              <BackspaceIcon />
            </Key>
          )}
        </div>
      ))}
    </div>
  );
}
