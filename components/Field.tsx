type FieldProps = Omit<React.ComponentProps<"input">, "className"> & {
  label: string;
  /** Extra words after the label, e.g. "optional". */
  hint?: string;
  /** A line under the box: what is wrong, or that all is well. */
  message?: string | null;
  tone?: "neutral" | "error" | "good";
};

const TONES = { neutral: "text-muted", error: "text-error", good: "text-link" };

/** A labelled text box. The text is 16px so phones do not zoom in on focus. */
export function Field({ label, hint, message, tone = "neutral", id, ...input }: FieldProps) {
  const messageId = `${id}-message`;
  return (
    <div>
      <label htmlFor={id} className="text-small font-medium">
        {label}
        {hint && <span className="font-normal text-muted"> ({hint})</span>}
      </label>
      <input
        id={id}
        {...input}
        aria-describedby={message ? messageId : undefined}
        aria-invalid={tone === "error" ? true : undefined}
        className="mt-1.5 h-12 w-full rounded-button border border-border-strong bg-bg px-3 text-body text-text placeholder:text-muted"
      />
      {/* Always in the page, so screen readers announce changes and the layout does not jump. */}
      <p id={messageId} aria-live="polite" className={`mt-1.5 min-h-5 text-caption ${TONES[tone]}`}>
        {message}
      </p>
    </div>
  );
}
