import { z } from "zod";
import { toHttpUrl, toSlug } from "./branded.ts";
import type { HttpUrl, IdeaId } from "./branded.ts";
import { createCatalogParser } from "./catalogParser.ts";

export const MAX_IDEA_TITLE_LENGTH = 120;
export const MAX_IDEA_DESCRIPTION_LENGTH = 1000;
export const MAX_IDEA_AUTHOR_LENGTH = 120;

export const IDEAS_CATALOG_URL = toHttpUrl(
  "https://github.com/opnworks/opnworks.github.io/blob/main/ideas.json",
);
const NEW_IDEA_ISSUE_BASE_URL = toHttpUrl(
  "https://github.com/opnworks/opnworks.github.io/issues/new",
);

export interface Idea {
  readonly id: IdeaId;
  readonly title: string;
  readonly description: string;
  readonly author: string;
}

export interface IdeaDraft {
  readonly title: string;
  readonly description: string;
  readonly author: string;
}

export interface IdeaFieldErrors {
  readonly title?: string;
  readonly description?: string;
  readonly author?: string;
}

export type IdeaSubmissionOutcome =
  | { readonly status: "invalid"; readonly errors: IdeaFieldErrors }
  | {
      readonly status: "valid";
      readonly draft: IdeaDraft;
      readonly issueUrl: HttpUrl;
    };

export interface IdeaBoard {
  readonly ideas: ReadonlyArray<Idea>;
  readonly countLabel: string;
  readonly isEmpty: boolean;
}

const rawIdeaSchema = z.object({
  id: z.string().trim().min(1).optional(),
  title: z.string().trim().min(1).max(MAX_IDEA_TITLE_LENGTH),
  description: z.string().trim().min(1).max(MAX_IDEA_DESCRIPTION_LENGTH),
  author: z.string().trim().min(1).max(MAX_IDEA_AUTHOR_LENGTH),
});

function toIdeaId(raw: z.infer<typeof rawIdeaSchema>): IdeaId {
  const candidate = toSlug(raw.id ?? `${raw.title}-${raw.author}`);
  if (!candidate) {
    throw new TypeError(`Cannot derive idea ID from "${raw.title}".`);
  }
  return candidate as IdeaId;
}

function freezeIdea(raw: z.infer<typeof rawIdeaSchema>): Idea {
  return Object.freeze({
    id: toIdeaId(raw),
    title: raw.title,
    description: raw.description,
    author: raw.author,
  });
}

function formatIdeaCount(count: number): string {
  return `${count} ${count === 1 ? "idea" : "ideas"}`;
}

export function createIdeaBoard(ideas: ReadonlyArray<Idea>): IdeaBoard {
  const frozenIdeas = Object.freeze([...ideas]);
  return Object.freeze({
    ideas: frozenIdeas,
    countLabel: formatIdeaCount(frozenIdeas.length),
    isEmpty: frozenIdeas.length === 0,
  });
}

export const parseIdeaBoard = createCatalogParser({
  entityName: "idea",
  sourceName: "ideas.json",
  itemSchema: rawIdeaSchema,
  toDomainItem: freezeIdea,
  toCatalog: createIdeaBoard,
  validationFailureMessage: "The ideas catalog could not be validated.",
  loadFailureMessage: "The ideas catalog could not be loaded.",
});

interface FieldConstraint {
  readonly value: string;
  readonly requiredMessage: string;
  readonly maxLength: number;
}

function validateLengthField(constraint: FieldConstraint): string | undefined {
  if (!constraint.value) return constraint.requiredMessage;
  if (constraint.value.length > constraint.maxLength) {
    return `Keep this under ${constraint.maxLength} characters.`;
  }
  return undefined;
}

function trimIdeaDraft(rawDraft: IdeaDraft): IdeaDraft {
  return Object.freeze({
    title: rawDraft.title.trim(),
    description: rawDraft.description.trim(),
    author: rawDraft.author.trim(),
  });
}

function collectDraftErrors(draft: IdeaDraft): IdeaFieldErrors {
  return Object.freeze({
    title: validateLengthField({
      value: draft.title,
      requiredMessage: "Please add a title.",
      maxLength: MAX_IDEA_TITLE_LENGTH,
    }),
    description: validateLengthField({
      value: draft.description,
      requiredMessage: "Please add a description.",
      maxLength: MAX_IDEA_DESCRIPTION_LENGTH,
    }),
    author: validateLengthField({
      value: draft.author,
      requiredMessage: "Please add your name.",
      maxLength: MAX_IDEA_AUTHOR_LENGTH,
    }),
  });
}

export function buildIdeaIssueUrl(draft: IdeaDraft): HttpUrl {
  const body = `## Idea summary\n${draft.description}\n\nSubmitted by: ${draft.author}`;
  const params = new URLSearchParams({ title: `Idea: ${draft.title}`, body });
  return toHttpUrl(`${NEW_IDEA_ISSUE_BASE_URL}?${params.toString()}`);
}

export function evaluateIdeaDraft(rawDraft: IdeaDraft): IdeaSubmissionOutcome {
  const draft = trimIdeaDraft(rawDraft);
  const errors = collectDraftErrors(draft);
  if (errors.title || errors.description || errors.author) {
    return { status: "invalid", errors };
  }
  return { status: "valid", draft, issueUrl: buildIdeaIssueUrl(draft) };
}
