import type { HttpUrl } from "../../domain/branded.ts";
import type { CatalogLoadResult } from "../../domain/errors.ts";
import type { IdeaBoard } from "../../domain/idea.ts";
import { AlertBanner } from "../common/index.ts";
import SectionHeader from "../ui/SectionHeader.tsx";
import IdeaList from "./IdeaList.tsx";
import IdeaSubmissionForm from "./IdeaSubmissionForm.tsx";

export interface IdeasSectionProps {
  readonly catalog: CatalogLoadResult<IdeaBoard>;
  readonly onOpenIssueUrl?: (url: HttpUrl) => void;
}

export default function IdeasSection({
  catalog,
  onOpenIssueUrl,
}: IdeasSectionProps) {
  return (
    <section className="ideas" id="ideas" aria-labelledby="ideas-title">
      <div className="container">
        <SectionHeader
          eyebrow="THE IDEA BOARD"
          titleId="ideas-title"
          title="Share an idea."
        >
          Got something Opnworks should build or explore?
          <br />
          Draft it here and open a GitHub issue in one click.
        </SectionHeader>
        <IdeaSubmissionForm onOpenIssueUrl={onOpenIssueUrl} />

        {catalog.status === "error" ? (
          <AlertBanner message={catalog.error.message} />
        ) : (
          <>
            <p className="results-summary" aria-live="polite">
              {catalog.data.countLabel}
            </p>
            <IdeaList board={catalog.data} />
          </>
        )}
      </div>
    </section>
  );
}
