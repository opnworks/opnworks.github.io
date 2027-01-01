# Opnworks

Opnworks is a home for open-source tools built to be useful to people, from personal apps to software-development agents. Explore the projects, find one that interests you, and see how to contribute.

The site is a static application built with React, TypeScript, and Vite and published at <https://opnworks.github.io>. Project details live in [`projects.json`](projects.json); update that catalog when adding or changing a project. The **Ideas** tab lists community ideas from [`ideas.json`](ideas.json) and opens prefilled GitHub issues for new proposals.

## Local development

Requires Node.js 24 LTS (see [`.nvmrc`](.nvmrc)). Install dependencies reproducibly and start the Vite development server:

```bash
npm ci
npm run dev
```

Run quality checks and build the production bundle locally:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

## Categories

- **Personal** — tools and assistants for personal workflows, privacy, and finances.
- **SDLC & engineering agents** — agents and tools for building and delivering software.
- **Research & experiments** — explorations, prototypes, and emerging ideas.

Only projects with a catalog entry are shown. Add new categories as projects are added; avoid empty or aspirational project cards.

## Architecture & standards

- [`ARCHITECTURE.md`](ARCHITECTURE.md) — module boundaries, domain layer (`src/domain/`), and the three-tier component model (`src/components/common/` portable Opnworks primitives vs. hub-specific `ui/`, `layout/`, `projects/`, and `ideas/`).
- [`.github/coding-standard.md`](.github/coding-standard.md) & [`AGENTS.md`](AGENTS.md) — coding standards and AI agent workflow rules.

## Publish

GitHub Pages is configured to deploy the built `dist/` output via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on pushes to `main`. Project code, issues, roadmaps, and contribution instructions remain in each project's own repository.
