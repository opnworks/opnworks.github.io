# AGENTS.md

Repository instructions for all AI coding agents, CLI harnesses, IDE assistants, and automated reviewers (including GitHub Copilot, Claude Code, OpenAI Codex, Cursor, Windsurf, Gemini CLI, JetBrains Junie, Cline, Aider, and custom harnesses).

@.github/coding-standard.md

> **Mandatory requirement for all agents and harnesses:**
> `.github/coding-standard.md` is the canonical coding standard for this repository. If your harness does not automatically inline `@` file imports, you **must** read `.github/coding-standard.md` before planning, writing, refactoring, or reviewing code, and strictly adhere to every rule in it.

## Project overview

- **Repository:** `opnworks.github.io` — the public Opnworks open-source project hub published at <https://opnworks.github.io>.
- **Catalog source of truth:** `projects.json` holds factual metadata and contribution links for Opnworks projects, and `ideas.json` holds accepted community ideas. Code, roadmaps, and issue trackers belong in each project's own repository.
- **Architecture reference:** See [`ARCHITECTURE.md`](ARCHITECTURE.md) for module boundaries (`src/domain/`, composition root in `src/main.tsx`, and `src/components/common/` vs. hub-specific `ui/`, `layout/`, `projects/`, and `ideas/`).
- **Stack & runtime:** Node.js 24 LTS, ES Modules (`"type": "module"`), TypeScript, React (as UI components migrate/expand), HTML/CSS, ESLint 10 (`typescript-eslint`), and GitHub Actions CI/Pages deployment.

## Commands and verification

Run the smallest relevant verification commands before finishing any code change, and explicitly report if a check is not yet configured or could not be run:

- Install dependencies reproducibly: `npm ci`
- Run linter: `npm run lint`
- Type-check TypeScript: `npm run typecheck` (`npx tsc --noEmit`)
- Run tests: `npm test`
- Build production bundle: `npm run build`
- Start local dev server: `npm run dev`

## Git workflow for agents

- **Never automatically `git commit` or `git push` changes.** Leave modified and newly created files uncommitted in the working tree so the contributor can review, stage, commit, and push them—unless the user explicitly asks you to commit or push in that prompt.
- Do not rewrite history, force-push, or modify remote branches/PRs unless explicitly requested.

## Core non-negotiable standards (summary)

All rules in `.github/coding-standard.md` apply in full. Key invariants:

1. **Architecture & design:**
   - Follow **SOLID**, **YAGNI**, **KISS**, **DRY**, **Law of Demeter**, and **composition over inheritance**.
   - **Tell, don't ask:** domain models own their data, validation, and behavior; keep domain logic pure and out of React components, DOM glue, HTTP handlers, and CLI scripts. Wire dependencies at the composition root.
   - Keep functions, methods, and custom Hooks concise (**under ~15 lines**), at one level of abstraction, with **3 or fewer parameters** (group related inputs into typed objects; no boolean flag parameters). Separate commands from queries (CQS) and use guard clauses to fail fast.
   - Prefer immutability (`readonly`, `ReadonlyArray`, `as const`, non-mutating transforms); never mutate arguments, props, state, or module-global state.

2. **Node.js & TypeScript:**
   - Place **all `import` statements at module top**, use `import type` for type-only imports, and use `node:` prefixes for Node built-ins.
   - Enforce strict TypeScript types (no `any` or `@ts-ignore`); parse and validate external/untrusted inputs (HTTP payloads, JSON catalogs, env vars) at system boundaries.
   - Use `async`/`await` cleanly with no floating promises, propagate `AbortSignal` where applicable, and never block the event loop with sync I/O after startup.

3. **React component design (`react.dev` principles):**
   - **Pure components & Rules of React:** components and Hooks must be pure and idempotent; never run side effects or mutate external values/refs during render; never call component functions directly; call `use*` Hooks unconditionally at the top level only.
   - **Minimal, well-structured state:** never store static values, props, or derived data in `useState`—compute derived values during render. Lift shared state to the closest common parent, keep state flat, store selected IDs instead of duplicated objects, and use discriminated unions/`status` unions instead of competing boolean flags.
   - **Effects as an escape hatch only:** use `useEffect` solely to synchronize with external systems (with idempotent cleanup/abort); never use Effects to derive render data or handle user events; reset subtree state via `key` props.
   - **Component layering:** place brand-consistent, domain-agnostic primitives reusable across Opnworks apps in `src/components/common/` (with zero imports from app domain/feature modules so they can be extracted to a shared library), hub-specific shared UI in `src/components/ui/`, and domain views in feature folders (`layout/`, `projects/`, `ideas/`).
   - **Accessibility & safety:** use stable domain `key`s (never indices on dynamic lists), semantic HTML + keyboard/ARIA support, `rel="noreferrer"` on `target="_blank"` links, and never pass unsanitized content to `dangerouslySetInnerHTML` or `innerHTML`.

4. **Configuration, security & governance:**
   - Never hardcode or commit secrets, credentials, `.env` files, `node_modules/`, `.idea/`, or private org values in code, client bundles, tests, or docs.
   - Preserve error `cause` chains with specific `Error` types; never silently swallow errors; keep `projects.json` and documentation strictly factual.
