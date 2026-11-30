import { useEffect, useMemo, useRef, useState } from "react";
import ProjectCard from "./ProjectCard.tsx";
import type { Project } from "../types/project.ts";

interface ProjectCatalogProps {
  projects: Project[];
}

interface CategoryCount {
  name: string;
  count: number;
}

export default function ProjectCatalog({ projects }: ProjectCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const categories = useMemo<CategoryCount[]>(() => {
    const counts = new Map<string, number>();
    for (const project of projects) {
      counts.set(project.category, (counts.get(project.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [projects]);

  const visibleProjects = useMemo<Project[]>(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
    return projects.filter((project) => {
      const inCategory =
        selectedCategory === "all" || project.category === selectedCategory;
      if (!inCategory) return false;
      if (!normalizedQuery) return true;

      const searchableText = [
        project.name,
        project.category,
        project.focus,
        project.summary,
        project.context,
        project.contribute,
        ...(project.stack ?? []),
      ]
        .join(" ")
        .toLocaleLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [projects, selectedCategory, searchQuery]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const activeTag = document.activeElement?.tagName;
      if (
        event.key === "/" &&
        activeTag !== "INPUT" &&
        activeTag !== "TEXTAREA"
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (
        event.key === "Escape" &&
        document.activeElement === searchInputRef.current
      ) {
        setSearchQuery("");
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleClearSearch() {
    setSearchQuery("");
    searchInputRef.current?.focus();
  }

  const countLabel = `${visibleProjects.length} ${
    visibleProjects.length === 1 ? "project" : "projects"
  }${selectedCategory === "all" ? "" : ` in ${selectedCategory}`}`;

  return (
    <section className="catalog" id="projects" aria-labelledby="catalog-title">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE PROJECT SHELF</p>
            <h2 id="catalog-title">Pick a thread.</h2>
          </div>
          <p className="section-aside">
            Every project has its own home on GitHub.
            <br />
            This is your map to getting started.
          </p>
        </div>

        <div className="catalog-controls">
          <div
            id="category-filters"
            className="filters"
            role="group"
            aria-label="Filter projects by category"
          >
            <button
              className={`filter-button${selectedCategory === "all" ? " is-active" : ""}`}
              type="button"
              aria-pressed={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
            >
              All projects{" "}
              <span className="filter-count">{projects.length}</span>
            </button>
            {categories.map(({ name, count }) => {
              const isActive = selectedCategory === name;
              return (
                <button
                  key={name}
                  className={`filter-button${isActive ? " is-active" : ""}`}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(name)}
                >
                  {name} <span className="filter-count">{count}</span>
                </button>
              );
            })}
          </div>

          <label className="search-box">
            <svg
              className="search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="16.65" y1="16.65" x2="21" y2="21" />
            </svg>
            <span className="visually-hidden">Search projects</span>
            <input
              ref={searchInputRef}
              id="project-search"
              type="search"
              placeholder="Search projects or tools"
              autoComplete="off"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            {searchQuery ? (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={handleClearSearch}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </label>
        </div>

        <p id="results-summary" className="results-summary" aria-live="polite">
          {countLabel}
        </p>

        {visibleProjects.length > 0 ? (
          <div id="project-list" className="project-list" aria-live="polite">
            {visibleProjects.map((project, index) => (
              <ProjectCard
                key={project.name}
                project={project}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div id="empty-state" className="empty-state">
            <span className="empty-mark" aria-hidden="true">
              ?
            </span>
            <p>No projects match that search.</p>
            <button
              id="clear-search"
              className="text-button"
              type="button"
              onClick={handleClearSearch}
            >
              Clear search
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
