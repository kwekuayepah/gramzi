import { Button, TextLink } from "./Button";
import { Card } from "./Card";

type SignUpPromptProps = {
  /** Username of the friend whose invite link brought this visitor here, if any. */
  invitedBy?: string | null;
  onSignUp: () => void;
  onNotNow: () => void;
};

/** Offered to a guest after a win. Easy to wave away. */
export function SignUpPrompt({ invitedBy, onSignUp, onNotNow }: SignUpPromptProps) {
  return (
    <Card as="section" aria-label="Save your streak" className="mt-4">
      <p className="text-body font-medium">
        {invitedBy
          ? `Sign up to connect with @${invitedBy} and save your streak.`
          : "Save your streak and play with friends."}
      </p>
      <p className="mt-1 text-caption text-muted">Free, and takes a few seconds.</p>
      <div className="mt-3 flex items-center gap-4">
        <Button variant="secondary" className="w-auto! flex-1" onClick={onSignUp}>
          Sign up
        </Button>
        <TextLink onClick={onNotNow}>Not now</TextLink>
      </div>
    </Card>
  );
}
