import { Link } from "../common/index.ts";

export default function CollabSection() {
  return (
    <section className="collab-section" aria-labelledby="collab-title">
      <div className="container">
        <div className="collab">
          <div className="collab-symbol" aria-hidden="true">
            GH
          </div>
          <div>
            <p className="eyebrow">A GOOD PLACE TO START</p>
            <h2 id="collab-title">Curious? Come build with us.</h2>
            <p>
              Browse open issues, read the project guide, or open a discussion.
              You don’t need to have everything figured out before joining in.
            </p>
          </div>
          <Link className="collab-link" href="#projects">
            Choose a project
          </Link>
        </div>
      </div>
    </section>
  );
}
