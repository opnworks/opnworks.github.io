import type { CSSProperties } from "react";
import type { Project } from "../types/project.ts";

interface ProjectCardProps {
  project: Project;
  index: number;
}

type CardStyle = CSSProperties & {
  "--card-index": number;
};

export default function ProjectCard({ project, index }: ProjectCardProps) {
  const titleId = `project-title-${index}`;
  const cardStyle: CardStyle = { "--card-index": index };

  return (
    <article
      className="project-card"
      style={cardStyle}
      aria-labelledby={titleId}
    >
      <div className="card-main">
        <div className="project-title-row">
          <h3 id={titleId}>{project.name}</h3>
          <a
            className="repo-link"
            href={project.repository}
            target="_blank"
            rel="noreferrer"
          >
            Repository
          </a>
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
      <div className="card-actions">
        <a
          className="primary-action"
          href={project.issues}
          target="_blank"
          rel="noreferrer"
        >
          Browse open issues
        </a>
        <div className="secondary-actions">
          <a href={project.readme} target="_blank" rel="noreferrer">
            Project README
          </a>
        </div>
      </div>
    </article>
  );
}
