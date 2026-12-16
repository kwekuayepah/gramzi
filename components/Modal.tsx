"use client";

import { useEffect, useRef } from "react";

type ModalProps = {
  /** Small label above the title, e.g. "Gramzi #12". */
  eyebrow?: string;
  title: string;
  onClose: () => void;
  /** Keeps the modal hidden for a moment, e.g. while the board finishes animating. */
  delayMs?: number;
  children: React.ReactNode;
};

/** A bottom sheet on phones and a centred card on larger screens. */
export function Modal({ eyebrow, title, onClose, delayMs = 0, children }: ModalProps) {
  const delay = { animationDelay: `${delayMs}ms` };
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="animate-appear fixed inset-0 z-10 flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
      style={delay}
      onClick={onClose}
      // autoFocus cannot land on a button that is still hidden by the delay,
      // so move focus in once the modal has actually appeared.
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) closeButton.current?.focus();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
        style={delay}
        className="animate-rise max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-surface p-5 shadow-2xl sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            {eyebrow && (
              <p className="text-xs font-semibold tracking-wide text-ink/50 uppercase">{eyebrow}</p>
            )}
            <h2 id="modal-title" className="mt-1 text-xl leading-tight font-bold text-balance">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            ref={closeButton}
            autoFocus
            aria-label="Close"
            className="-mt-1 -mr-1 rounded-full p-2 text-xl leading-none text-ink/60 hover:bg-key hover:text-ink"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
