import { useState } from "react";
import type { SyntheticEvent } from "react";
import type { HttpUrl } from "../../domain/branded.ts";
import {
  evaluateIdeaDraft,
  IDEAS_CATALOG_URL,
  MAX_IDEA_AUTHOR_LENGTH,
  MAX_IDEA_DESCRIPTION_LENGTH,
  MAX_IDEA_TITLE_LENGTH,
} from "../../domain/idea.ts";
import type { IdeaDraft, IdeaFieldErrors } from "../../domain/idea.ts";
import { Button, ExternalLink, FormField } from "../common/index.ts";
import type { TextFieldSpec } from "../common/index.ts";

type SubmissionState =
  | { readonly status: "idle" }
  | { readonly status: "invalid"; readonly errors: IdeaFieldErrors }
  | { readonly status: "ready"; readonly issueUrl: HttpUrl };

const EMPTY_DRAFT: IdeaDraft = Object.freeze({
  title: "",
  description: "",
  author: "",
});

const TITLE_SPEC: TextFieldSpec = {
  id: "idea-title",
  name: "title",
  label: "Title",
  placeholder: "A short name for your idea",
  maxLength: MAX_IDEA_TITLE_LENGTH,
  autoComplete: "off",
};

const DESCRIPTION_SPEC: TextFieldSpec = {
  id: "idea-description",
  name: "description",
  label: "Description",
  placeholder: "What is it? What problem does it solve?",
  maxLength: MAX_IDEA_DESCRIPTION_LENGTH,
  multilineRows: 4,
};

const AUTHOR_SPEC: TextFieldSpec = {
  id: "idea-author",
  name: "author",
  label: "Author",
  placeholder: "Your name or handle",
  maxLength: MAX_IDEA_AUTHOR_LENGTH,
  autoComplete: "name",
};

export interface IdeaSubmissionFormProps {
  readonly onOpenIssueUrl?: (url: HttpUrl) => void;
}

function openInNewTab(url: HttpUrl): void {
  window.open(url, "_blank", "noopener,noreferrer");
}

export default function IdeaSubmissionForm({
  onOpenIssueUrl = openInNewTab,
}: IdeaSubmissionFormProps) {
  const [draft, setDraft] = useState<IdeaDraft>(EMPTY_DRAFT);
  const [submission, setSubmission] = useState<SubmissionState>({
    status: "idle",
  });

  function updateField(field: keyof IdeaDraft, value: string): void {
    setDraft((current) => ({ ...current, [field]: value }));
    if (submission.status === "ready") {
      setSubmission({ status: "idle" });
    }
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>): void {
    event.preventDefault();
    const outcome = evaluateIdeaDraft(draft);
    if (outcome.status === "invalid") {
      setSubmission({ status: "invalid", errors: outcome.errors });
      return;
    }
    setDraft(EMPTY_DRAFT);
    setSubmission({ status: "ready", issueUrl: outcome.issueUrl });
    onOpenIssueUrl(outcome.issueUrl);
  }

  const errors = submission.status === "invalid" ? submission.errors : {};

  return (
    <div className="ideas-layout">
      <form className="idea-form" onSubmit={handleSubmit} noValidate>
        <FormField
          spec={TITLE_SPEC}
          value={draft.title}
          error={errors.title}
          onChange={(value) => updateField("title", value)}
        />
        <FormField
          spec={DESCRIPTION_SPEC}
          value={draft.description}
          error={errors.description}
          onChange={(value) => updateField("description", value)}
        />
        <FormField
          spec={AUTHOR_SPEC}
          value={draft.author}
          error={errors.author}
          onChange={(value) => updateField("author", value)}
        />
        <div className="form-actions">
          <Button type="submit">Propose idea on GitHub</Button>
          {submission.status === "ready" ? (
            <span className="form-note" role="status">
              Issue draft opened —{" "}
              <ExternalLink className="inline-link" href={submission.issueUrl}>
                continue on GitHub
              </ExternalLink>
              .
            </span>
          ) : null}
        </div>
      </form>

      <p className="idea-storage-note">
        Submitting opens a prefilled GitHub issue so the community can discuss
        your idea. Accepted ideas live in{" "}
        <ExternalLink href={IDEAS_CATALOG_URL}>ideas.json</ExternalLink>.
      </p>
    </div>
  );
}
