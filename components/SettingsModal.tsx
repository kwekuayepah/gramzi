import { ContrastToggle } from "./ContrastToggle";
import { Modal } from "./Modal";
import { ThemeToggle } from "./ThemeToggle";

export function SettingsModal({ onClose }: { onClose: () => void }) {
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
      </div>
    </Modal>
  );
}
