# Architecture & Code Design

Technical overview of the `opnworks.github.io` codebase. For coding rules and style invariants, see [`.github/coding-standard.md`](.github/coding-standard.md).

## 1. Static-first hub model

- **Zero backend:** GitHub Pages serves the static Vite production bundle (`dist/`). No custom runtime server or environment variables are required.
- **Catalogs as data:** [`projects.json`](projects.json) and [`ideas.json`](ideas.json) hold factual metadata.
- **GitHub-native proposals:** Submitting the **Ideas** form validates input client-side and opens a prefilled GitHub issue URL on this repository; accepted ideas are added to `ideas.json` via pull request.

## 2. Directory & layer boundaries

```text
src/
├── main.tsx                 # Composition root: parses JSON catalogs & mounts <App />
├── App.tsx                  # Top-level layout & tab routing
├── domain/                  # Pure domain models, Zod schemas & invariants (no React/DOM)
│   ├── branded.ts           # Nominal branded types (ProjectId, IdeaId, HttpUrl)
│   ├── errors.ts            # CatalogValidationError (preserves { cause }) & CatalogLoadResult
│   ├── catalogParser.ts     # Generic createCatalogParser({...}) factory
│   ├── project.ts           # ProjectDirectory model, category counts & search filtering
│   ├── idea.ts              # IdeaBoard model, draft validation & GitHub issue URL builder
│   └── navigation.ts        # Tab types, hash resolution & skip-link lookup
├── hooks/
│   └── useActiveTab.ts      # Synchronizes active tab with window hashchange
└── components/
    ├── common/              # Portable Opnworks design-system primitives (extractable)
    ├── ui/                  # Shared UI specific to this hub's layout
    ├── layout/              # Site chrome (Header, Hero, CollabSection, Footer)
    ├── projects/            # Project shelf views (ProjectCatalog, CategoryFilters, ProjectCard)
    └── ideas/               # Ideas board views (IdeasSection, IdeaSubmissionForm, IdeaList)
```

## 3. Component segregation (`common/` vs. app-specific)

Components are split into three strict tiers so all Opnworks apps can share a consistent visual brand while keeping app-specific views cleanly isolated:

1. **`src/components/common/` — Portable Opnworks primitives**
   - Contains `Button`, `Link`, `NavLink`, `ExternalLink`, `FilterButton`, `FormField`, `SearchInput` (with `useSearchShortcut`), `EmptyState`, and `AlertBanner`, re-exported through [`src/components/common/index.ts`](src/components/common/index.ts).
   - **Dependency rule:** `common/` may only import from `react` and sibling `./*` files inside `common/`—never from `src/domain/`, `src/hooks/`, or app-specific folders. This keeps `common/` ready to lift directly into a shared `@opnworks/*` UI library.
2. **`src/components/ui/` — Hub-specific shared UI**
   - Contains `SectionHeader` and `SkipLink`, which are reused across sections of this site (`ProjectCatalog` and `IdeasSection`) but coupled to this hub's editorial layout and navigation domain.
3. **`src/components/{layout,projects,ideas}/` — Feature & chrome views**
   - Compose `common/` and `ui/` components with domain models (`ProjectDirectory`, `IdeaBoard`) and never manipulate raw DOM or duplicate domain filtering/validation logic.

## 4. Data flow, validation & navigation

- **Parse, don't validate:** At startup in `src/main.tsx`, `parseProjectDirectory` and `parseIdeaBoard` (built via `createCatalogParser`) validate JSON catalogs with Zod, check ID uniqueness, `Object.freeze` domain objects, and return a discriminated `CatalogLoadResult<T>` (`ready` | `error`).
- **Tell, don't ask:** Feature components delegate filtering, counting, and draft evaluation to domain models (`directory.filter(...)`, `evaluateIdeaDraft(...)`) rather than branching on raw fields during render.
- **Explicit degraded states:** If a catalog fails schema validation, `ProjectCatalog` or `IdeasSection` renders an accessible `AlertBanner` (`role="alert"`) rather than failing silently.
- **URL hash as single source of truth:** Navigation uses `Link` and `NavLink` (`#projects`, `#ideas`) synchronized via `useActiveTab()`. Non-tab hashes such as `#top` preserve the current tab.

## 5. Runtime & quality gates

- **Runtime:** Node.js 24 LTS pinned in [`.nvmrc`](.nvmrc) and `package.json` (`engines`), consumed by GitHub Actions (`node-version-file: .nvmrc`).
- **Checks:** `npm run lint` (ESLint 10 + `typescript-eslint` + `eslint-plugin-react-hooks`), `npm run typecheck` (`strict` + `noUncheckedIndexedAccess`), `npm test` (Vitest + React Testing Library), and `npm run build` (gated in CI via `.github/workflows/lint.yml` and `.github/workflows/deploy.yml`).
