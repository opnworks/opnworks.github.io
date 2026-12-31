import type { Tab } from "../../domain/navigation.ts";
import { ExternalLink, Link, NavLink } from "../common/index.ts";

export interface HeaderProps {
  readonly activeTab: Tab;
}

export default function Header({ activeTab }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link
          className="wordmark"
          href="#top"
          ariaLabel="Opnworks projects home"
        >
          <span className="wordmark-mark">o.</span>
          <span>open projects</span>
        </Link>

        <nav className="tab-nav" aria-label="Sections">
          <NavLink href="#projects" isActive={activeTab === "projects"}>
            Projects
          </NavLink>
          <NavLink href="#ideas" isActive={activeTab === "ideas"}>
            Ideas
          </NavLink>
        </nav>

        <ExternalLink
          className="github-link"
          href="https://github.com/opnworks"
        >
          View GitHub organization
        </ExternalLink>
      </div>
    </header>
  );
}
