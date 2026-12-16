/** A short status line that floats under the header, e.g. "Your 6-day streak is saved." */
export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center px-3">
      <p
        role="status"
        className="animate-appear rounded-button bg-text px-4 py-2 text-center text-small text-bg shadow-modal"
      >
        {children}
      </p>
    </div>
  );
}
