import type { ReactNode } from "react";

export interface EmptyStateProps {
  readonly id?: string;
  readonly glyph?: string;
  readonly message: string;
  readonly children?: ReactNode;
}

export default function EmptyState({
  id,
  glyph = "?",
  message,
  children,
}: EmptyStateProps) {
  return (
    <div id={id} className="empty-state">
      <span className="empty-mark" aria-hidden="true">
        {glyph}
      </span>
      <p>{message}</p>
      {children}
    </div>
  );
}
