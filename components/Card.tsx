type CardProps = {
  as?: "div" | "section" | "article";
  className?: string;
  children: React.ReactNode;
} & React.AriaAttributes;

/** A flat, bordered surface. Used for the explainer and the stats. */
export function Card({ as: Tag = "div", className = "", children, ...aria }: CardProps) {
  return (
    <Tag {...aria} className={`rounded-card border border-border bg-surface p-5 ${className}`}>
      {children}
    </Tag>
  );
}
