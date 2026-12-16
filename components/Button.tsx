type ButtonProps = React.ComponentProps<"button"> & {
  /** One primary button per screen. Everything else is secondary or a text link. */
  variant?: "primary" | "secondary";
};

const VARIANTS = {
  primary: "bg-green text-ink hover:bg-green-hover",
  secondary: "border border-border-strong bg-transparent text-text hover:bg-surface-2",
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={`h-12 w-full rounded-button px-4 text-body font-medium transition-[background-color,scale] active:scale-98 ${VARIANTS[variant]} ${className}`}
    />
  );
}

/** A square, label-less button for the few universal icons. */
export function IconButton({ label, className = "", ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className={`flex size-11 items-center justify-center rounded-button text-text transition-colors hover:bg-surface-2 ${className}`}
    />
  );
}

/** A quiet inline action that reads as a link. */
export function TextLink({ className = "", ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={`rounded-key text-caption text-link underline underline-offset-4 ${className}`}
    />
  );
}
