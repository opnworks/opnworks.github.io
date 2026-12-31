import { ExternalLink, Link } from "../common/index.ts";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <ExternalLink
          className="footer-brand"
          href="https://github.com/opnworks"
        >
          Opnworks <span>·</span> building in the open
        </ExternalLink>
        <p>New projects and new collaborators always welcome.</p>
        <Link className="back-top" href="#top">
          Back to top
        </Link>
      </div>
    </footer>
  );
}
