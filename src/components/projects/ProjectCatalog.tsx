import { useState } from "react";
import type { CatalogLoadResult } from "../../domain/errors.ts";
import { ALL_CATEGORIES } from "../../domain/project.ts";
import type {
  ProjectDirectory,
  ProjectFilterResult,
} from "../../domain/project.ts";
import {
  AlertBanner,
  Button,
  EmptyState,
  SearchInput,
} from "../common/index.ts";
import SectionHeader from "../ui/SectionHeader.tsx";
import CategoryFilters from "./CategoryFilters.tsx";
import ProjectCard from "./ProjectCard.tsx";

export interface ProjectCatalogProps {
  readonly catalog: CatalogLoadResult<ProjectDirectory>;
}

interface ProjectResultsViewProps {
  readonly result: ProjectFilterResult;
  readonly onResetSearch: () => void;
}

function ProjectResultsView({
  result,
  onResetSearch,
}: ProjectResultsViewProps) {
  if (result.isEmpty) {
    return (
      <EmptyState id="empty-state" message="No projects match that search.">
        <Button id="clear-search" variant="text" onClick={onResetSearch}>
          Clear search
        </Button>
      </EmptyState>
    );
  }

  return (
    <div id="project-list" className="project-list" aria-live="polite">
      {result.projects.map((project, order) => (
        <ProjectCard
          key={project.id}
          project={project}
          animationOrder={order}
        />
      ))}
    </div>
  );
}

function ReadyProjectCatalog({
  directory,
}: {
  readonly directory: ProjectDirectory;
}) {
  const [selectedCategory, setSelectedCategory] =
    useState<string>(ALL_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filterResult = directory.filter({
    category: selectedCategory,
    query: searchQuery,
  });

  return (
    <>
      <div className="catalog-controls">
        <CategoryFilters
          categories={directory.categories}
          totalCount={directory.totalCount}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
        <SearchInput
          id="project-search"
          label="Search projects"
          placeholder="Search projects or tools"
          query={searchQuery}
          onQueryChange={setSearchQuery}
        />
      </div>

      <p id="results-summary" className="results-summary" aria-live="polite">
        {filterResult.summaryLabel}
      </p>

      <ProjectResultsView
        result={filterResult}
        onResetSearch={() => setSearchQuery("")}
      />
    </>
  );
}

export default function ProjectCatalog({ catalog }: ProjectCatalogProps) {
  return (
    <section className="catalog" id="projects" aria-labelledby="catalog-title">
      <div className="container">
        <SectionHeader
          eyebrow="THE PROJECT SHELF"
          titleId="catalog-title"
          title="Pick a thread."
        >
          Every project has its own home on GitHub.
          <br />
          This is your map to getting started.
        </SectionHeader>
        {catalog.status === "error" ? (
          <AlertBanner message={catalog.error.message} />
        ) : (
          <ReadyProjectCatalog directory={catalog.data} />
        )}
      </div>
    </section>
  );
}
