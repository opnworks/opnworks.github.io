import type { ReactNode } from "react";

export interface NavLinkProps {
  readonly href: string;
  readonly isActive: boolean;
  readonly children: ReactNode;
}

export default function NavLink({ href, isActive, children }: NavLinkProps) {
  return (
    <a
      className={`tab-link${isActive ? " is-active" : ""}`}
      href={href}
      aria-current={isActive ? "page" : undefined}
    >
      {children}
    </a>
  );
}
