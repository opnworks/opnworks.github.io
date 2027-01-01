import { Link } from "../common/index.ts";

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="status-dot" /> BUILT IN THE OPEN · OPEN TO
            COLLABORATION
          </p>
          <h1 id="hero-title">
            Good ideas get
            <br />
            <span>better together.</span>
          </h1>
          <p className="hero-description">
            Explore open-source projects from Opnworks, from personal apps to AI
            agents for software development. Find a project that clicks and jump
            straight into the work.
          </p>
          <Link className="hero-cta" href="#projects">
            Browse projects
          </Link>
        </div>
        <div className="hero-note" aria-label="Hub principle">
          <span className="note-index">01 / THE IDEA</span>
          <p>
            Less hunting for context.
            <br />
            More time making useful things.
          </p>
          <span className="note-line" />
          <span className="note-caption">
            Choose what you care about.
            <br />
            Contribute at your own pace.
          </span>
        </div>
      </div>
    </section>
  );
}
