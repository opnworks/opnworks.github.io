export default function Header() {
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <a className="wordmark" href="#top" aria-label="Opnworks projects home">
          <span className="wordmark-mark">o.</span>
          <span>open projects</span>
        </a>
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
