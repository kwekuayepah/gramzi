"use client";

import { useEffect, useRef } from "react";
import { IconButton } from "./Button";
import { CloseIcon } from "./icons";

type ModalPanelProps = {
  /** Small label above the title, e.g. "Gramzi #12". */
  eyebrow?: string;
  title: string;
  onClose: () => void;
  /** Lets the caller move keyboard focus onto the panel. */
  panelRef?: React.Ref<HTMLDivElement>;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/** The sheet itself, without the backdrop. Also shown on its own in the styleguide. */
export function ModalPanel({
  eyebrow,
  title,
  onClose,
  panelRef,
  className = "",
  style,
  children,
}: ModalPanelProps) {
  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      // Focusable from code, so focus can move into the modal without
      // lighting up a focus ring on the close button.
      tabIndex={-1}
      onClick={(event) => event.stopPropagation()}
      style={style}
      className={`w-full max-w-game bg-surface p-5 text-text shadow-modal outline-none ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          {eyebrow && <p className="text-caption text-muted">{eyebrow}</p>}
          <h2 id="modal-title" className="font-display text-h2 text-balance">
            {title}
          </h2>
        </div>
        <IconButton label="Close" onClick={onClose} className="-mt-2 -mr-2 shrink-0">
          <CloseIcon />
        </IconButton>
      </div>
      {children}
    </div>
  );
}

type ModalProps = Omit<ModalPanelProps, "panelRef" | "className" | "style"> & {
  /** Keeps the modal hidden for a moment, e.g. while the board finishes animating. */
  delayMs?: number;
};

/** A bottom sheet on phones and a centred card on larger screens. */
export function Modal({ delayMs = 0, onClose, ...panel }: ModalProps) {
  const delay = { animationDelay: `${delayMs}ms` };
  const panelElement = useRef<HTMLDivElement>(null);

  // With no delay (or with animations switched off) there is no animation
  // end to wait for, so take focus straight away.
  useEffect(() => {
    if (delayMs === 0) panelElement.current?.focus();
  }, [delayMs]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="animate-appear fixed inset-0 z-10 flex items-end justify-center bg-backdrop sm:items-center sm:p-4"
      style={delay}
      onClick={onClose}
      // Nothing can take focus while the delay keeps the modal hidden, so
      // move focus in once it has actually appeared.
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) panelElement.current?.focus();
      }}
    >
      <ModalPanel
        {...panel}
        onClose={onClose}
        panelRef={panelElement}
        style={delay}
        className="animate-rise max-h-[92dvh] overflow-y-auto rounded-t-modal sm:rounded-modal sm:p-6"
      />
    </div>
  );
}
