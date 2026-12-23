import type { Tab } from "../types/tab.ts";

interface HeaderProps {
  activeTab: Tab;
}

export default function Header({ activeTab }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <a className="wordmark" href="#top" aria-label="Opnworks projects home">
          <span className="wordmark-mark">o.</span>
          <span>open projects</span>
        </a>

        <nav className="tab-nav" aria-label="Sections">
          <a
            className={`tab-link${activeTab === "projects" ? " is-active" : ""}`}
            href="#projects"
            aria-current={activeTab === "projects" ? "page" : undefined}
          >
            Projects
          </a>
          <a
            className={`tab-link${activeTab === "ideas" ? " is-active" : ""}`}
            href="#ideas"
            aria-current={activeTab === "ideas" ? "page" : undefined}
          >
            Ideas
          </a>
        </nav>

        <a
          className="github-link"
          href="https://github.com/opnworks"
          target="_blank"
          rel="noreferrer"
        >
          View GitHub organization
        </a>
      </div>
    </header>
  );
}
