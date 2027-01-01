import type { CSSProperties } from "react";
import type { Project } from "../../domain/project.ts";
import { ExternalLink } from "../common/index.ts";

export interface ProjectCardProps {
  readonly project: Project;
  readonly animationOrder: number;
}

type CardStyle = CSSProperties & {
  readonly "--card-index": number;
};

function CardTopline({ project }: { readonly project: Project }) {
  return (
    <div className="card-topline">
      <span className="project-category">
        {project.category} <span aria-hidden="true">/</span> {project.focus}
      </span>
      <span className="project-stage">
        <span className="stage-dot" aria-hidden="true" />
        {project.stage}
      </span>
    </div>
  );
}

function CardActions({ project }: { readonly project: Project }) {
  return (
    <div className="card-actions">
      <ExternalLink className="primary-action" href={project.issues}>
        Browse open issues
      </ExternalLink>
      <div className="secondary-actions">
        <ExternalLink href={project.readme}>Project README</ExternalLink>
        {project.contributingGuide ? (
          <ExternalLink href={project.contributingGuide}>
            Contribution guide
          </ExternalLink>
        ) : null}
      </div>
    </div>
  );
}

export default function ProjectCard({
  project,
  animationOrder,
}: ProjectCardProps) {
  const titleId = `project-title-${project.id}`;
  const cardStyle: CardStyle = { "--card-index": animationOrder };

  return (
    <article
      className="project-card"
      style={cardStyle}
      aria-labelledby={titleId}
    >
      <CardTopline project={project} />
      <div className="card-main">
        <div className="project-title-row">
          <h3 id={titleId}>{project.name}</h3>
          <ExternalLink className="repo-link" href={project.repository}>
            Repository
          </ExternalLink>
        </div>
        <p className="project-summary">{project.summary}</p>
        <div className="project-context">
          <div>
            <h4>Where it is</h4>
            <p>{project.context}</p>
          </div>
          <div>
            <h4>Ways to jump in</h4>
            <p>{project.contribute}</p>
          </div>
        </div>
        <div className="tech-stack" aria-label="Technologies">
          {project.stack.map((item) => (
            <span key={item} className="tech-tag">
              {item}
            </span>
          ))}
        </div>
      </div>
      <CardActions project={project} />
    </article>
  );
}
