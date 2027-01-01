import type { ReactNode } from "react";

export interface LinkProps {
  readonly href: string;
  readonly className?: string;
  readonly ariaLabel?: string;
  readonly children: ReactNode;
}

export default function Link({
  href,
  className,
  ariaLabel,
  children,
}: LinkProps) {
  return (
    <a className={className} href={href} aria-label={ariaLabel}>
      {children}
    </a>
  );
}
