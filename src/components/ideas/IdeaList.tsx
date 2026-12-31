import type { IdeaBoard } from "../../domain/idea.ts";
import { EmptyState } from "../common/index.ts";

export interface IdeaListProps {
  readonly board: IdeaBoard;
}

export default function IdeaList({ board }: IdeaListProps) {
  if (board.isEmpty) {
    return (
      <EmptyState message="No ideas listed yet. Propose the first one above." />
    );
  }

  return (
    <ul className="idea-list" aria-live="polite">
      {board.ideas.map((idea) => (
        <li key={idea.id} className="idea-card">
          <div className="idea-card-main">
            <h3>{idea.title}</h3>
            <p className="idea-description">{idea.description}</p>
          </div>
          <div className="idea-card-footer">
            <span className="idea-author">by {idea.author}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
