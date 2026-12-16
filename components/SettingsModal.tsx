import type { Account } from "@/hooks/useAccount";
import { AccountSettings } from "./AccountSettings";
import { ContrastToggle } from "./ContrastToggle";
import { Modal } from "./Modal";
import { ThemeToggle } from "./ThemeToggle";

type SettingsModalProps = {
  onClose: () => void;
  /** Left out when accounts are not set up. */
  account?: Account;
  onSignIn?: () => void;
  onPickUsername?: () => void;
  onFriends?: () => void;
};

export function SettingsModal({
  onClose,
  account,
  onSignIn,
  onPickUsername,
  onFriends,
}: SettingsModalProps) {
  return (
    <Modal title="Settings" onClose={onClose}>
      <div className="mt-4 space-y-6">
        <div>
          <p className="text-small font-medium">Theme</p>
          <div className="mt-2">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-small font-medium">High contrast</p>
            <p className="text-caption text-muted">Orange and blue tiles, easier to tell apart.</p>
          </div>
          <ContrastToggle />
        </div>

        {account && onSignIn && onPickUsername && onFriends && (
          <div className="border-t border-border pt-5">
            <AccountSettings
              account={account}
              onSignIn={onSignIn}
              onPickUsername={onPickUsername}
              onFriends={onFriends}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
