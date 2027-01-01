# Contributing to Opnworks

The site is a static React application built with Vite. Its project cards are generated from `projects.json`.

## Add or update a project

1. Add a project record to `projects.json` with its category, concise purpose, current stage, useful starting context, and contribution links.
2. Keep claims factual and grounded in the project's README or roadmap. Link to the project's issues rather than duplicating its task list here.
3. Use an existing category where it fits. Add a category only when there is at least one project to show in it.
4. Preview the page locally (`npm ci && npm run dev`), run `npm run lint && npm run typecheck && npm test`, and verify that search, filters, and links work on desktop and mobile.

The hub is an invitation and index, not a second source of truth. Code, issues, roadmaps, and contribution instructions belong in each project's repository.

## Propose or add an idea

The **Ideas** tab lets visitors draft an idea (title, description, author) and open a prefilled GitHub issue on this repository for discussion. Accepted ideas are listed in [`ideas.json`](ideas.json) via pull request; keep entries concise and factual.

## Coding standards and architecture

All human contributors and AI coding agents must follow the repository [Architecture Guide](ARCHITECTURE.md), [Coding Standards](.github/coding-standard.md), and agent workflow guide in [`AGENTS.md`](AGENTS.md). Place brand-consistent primitives reusable across Opnworks apps in `src/components/common/` (with zero app/domain imports) and keep hub-specific views in `src/components/{ui,layout,projects,ideas}/`.
