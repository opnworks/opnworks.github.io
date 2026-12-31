import { z } from "zod";
import { httpUrlSchema, toSlug } from "./branded.ts";
import type { HttpUrl, ProjectId } from "./branded.ts";
import { createCatalogParser } from "./catalogParser.ts";

export const ALL_CATEGORIES = "all";

export interface Project {
  readonly id: ProjectId;
  readonly name: string;
  readonly category: string;
  readonly focus: string;
  readonly summary: string;
  readonly stage: string;
  readonly context: string;
  readonly contribute: string;
  readonly stack: ReadonlyArray<string>;
  readonly repository: HttpUrl;
  readonly readme: HttpUrl;
  readonly issues: HttpUrl;
  readonly contributingGuide: HttpUrl | null;
}

export interface CategorySummary {
  readonly name: string;
  readonly count: number;
}

export interface ProjectFilterCriteria {
  readonly category: string;
  readonly query: string;
}

export interface ProjectFilterResult {
  readonly projects: ReadonlyArray<Project>;
  readonly summaryLabel: string;
  readonly isEmpty: boolean;
}

export interface ProjectDirectory {
  readonly totalCount: number;
  readonly categories: ReadonlyArray<CategorySummary>;
  filter(criteria: ProjectFilterCriteria): ProjectFilterResult;
}

const nonEmptyText = z.string().trim().min(1);

const rawProjectSchema = z.object({
  name: nonEmptyText,
  category: nonEmptyText,
  focus: nonEmptyText,
  summary: nonEmptyText,
  stage: nonEmptyText,
  context: nonEmptyText,
  contribute: nonEmptyText,
  stack: z.array(nonEmptyText).min(1),
  repository: httpUrlSchema,
  readme: httpUrlSchema,
  issues: httpUrlSchema,
  contributingGuide: httpUrlSchema.nullable(),
});

function toProjectId(name: string): ProjectId {
  const slug = toSlug(name);
  if (!slug) {
    throw new TypeError(`Cannot derive project ID from "${name}".`);
  }
  return slug as ProjectId;
}

function freezeProject(raw: z.infer<typeof rawProjectSchema>): Project {
  return Object.freeze({
    ...raw,
    id: toProjectId(raw.name),
    stack: Object.freeze([...raw.stack]),
  });
}

function summarizeCategories(
  projects: ReadonlyArray<Project>,
): ReadonlyArray<CategorySummary> {
  const counts = projects.reduce((acc, project) => {
    acc.set(project.category, (acc.get(project.category) ?? 0) + 1);
    return acc;
  }, new Map<string, number>());

  return Object.freeze(
    Array.from(counts.entries(), ([name, count]) =>
      Object.freeze({ name, count }),
    ),
  );
}

function buildSearchText(project: Project): string {
  return [
    project.name,
    project.category,
    project.focus,
    project.summary,
    project.context,
    project.contribute,
    ...project.stack,
  ]
    .join(" ")
    .toLocaleLowerCase();
}

function matchesCriteria(
  project: Project,
  criteria: ProjectFilterCriteria,
): boolean {
  const matchesCategory =
    criteria.category === ALL_CATEGORIES ||
    project.category === criteria.category;
  if (!matchesCategory) return false;
  const normalizedQuery = criteria.query.trim().toLocaleLowerCase();
  return !normalizedQuery || buildSearchText(project).includes(normalizedQuery);
}

function formatSummaryLabel(count: number, category: string): string {
  const noun = count === 1 ? "project" : "projects";
  const suffix = category === ALL_CATEGORIES ? "" : ` in ${category}`;
  return `${count} ${noun}${suffix}`;
}

export function createProjectDirectory(
  projects: ReadonlyArray<Project>,
): ProjectDirectory {
  const frozenProjects = Object.freeze([...projects]);
  const categories = summarizeCategories(frozenProjects);

  return Object.freeze({
    totalCount: frozenProjects.length,
    categories,
    filter(criteria: ProjectFilterCriteria): ProjectFilterResult {
      const matched = Object.freeze(
        frozenProjects.filter((project) => matchesCriteria(project, criteria)),
      );
      return Object.freeze({
        projects: matched,
        summaryLabel: formatSummaryLabel(matched.length, criteria.category),
        isEmpty: matched.length === 0,
      });
    },
  });
}

export const parseProjectDirectory = createCatalogParser({
  entityName: "project",
  sourceName: "projects.json",
  itemSchema: rawProjectSchema,
  toDomainItem: freezeProject,
  toCatalog: createProjectDirectory,
  validationFailureMessage: "The project catalog could not be validated.",
  loadFailureMessage: "The project catalog could not be loaded.",
});
