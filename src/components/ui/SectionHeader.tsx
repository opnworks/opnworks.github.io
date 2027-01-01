import type { ReactNode } from "react";

export interface SectionHeaderProps {
  readonly eyebrow: string;
  readonly titleId: string;
  readonly title: string;
  readonly children: ReactNode;
}

export default function SectionHeader({
  eyebrow,
  titleId,
  title,
  children,
}: SectionHeaderProps) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={titleId}>{title}</h2>
      </div>
      <p className="section-aside">{children}</p>
    </div>
  );
}
