# Contributing to Opnworks

The site is a static React application built with Vite. Its project cards are generated from `projects.json`.

## Add or update a project

1. Add a project record to `projects.json` with its category, concise purpose, current stage, useful starting context, and contribution links.
2. Keep claims factual and grounded in the project's README or roadmap. Link to the project's issues rather than duplicating its task list here.
3. Use an existing category where it fits. Add a category only when there is at least one project to show in it.
4. Preview the page locally using the commands in the README (`npm install && npm run dev`) and check that search, filters, and links work on desktop and mobile.

The hub is an invitation and index, not a second source of truth. Code, issues, roadmaps, and contribution instructions belong in each project's repository.

## Add an idea

The **Ideas** tab lets visitors share an idea (title, description, author). Submissions are stored on the shared ideas backend (see [`server/README.md`](server/README.md)) and shown to everyone. The repo-root [`ideas.json`](ideas.json) (`title`, `description`, `author`) seeds the board on a fresh backend and lists committed ideas; keep entries short and factual. Locally, run `npm run dev` and `npm run server`, and set `VITE_IDEAS_API_URL` (see `.env.example`).
