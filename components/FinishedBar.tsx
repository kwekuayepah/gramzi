import { Button } from "./Button";

type FinishedBarProps = {
  onSeeResult: () => void;
};

/**
 * Takes the keyboard's place once the game is over, so the result (and its
 * Share button) is always one obvious tap away after the card is closed.
 */
export function FinishedBar({ onSeeResult }: FinishedBarProps) {
  return (
    // h-45 matches the keyboard (three 56px rows and two gaps), so the board
    // does not jump when one replaces the other.
    <div className="flex h-45 w-full flex-col justify-center gap-3">
      <Button onClick={onSeeResult}>See result</Button>
      <p className="text-center text-caption text-muted">A new word arrives at midnight UTC.</p>
    </div>
  );
}
