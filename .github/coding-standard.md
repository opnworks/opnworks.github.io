# Coding Standards

Applies to human contributors and all AI coding agents, harnesses, and review tools. Revisit as architecture and tooling evolve.

## Code design

### Principles

- Follow **SOLID**: every module, class, React component, custom Hook, and function has one clear responsibility.
- Apply **YAGNI**, **KISS**, and **DRY**; avoid speculative abstractions and premature complexity.
- Keep modules and models cohesive: domain models own relevant data and behavior; avoid anemic models. **Tell, don't ask**: invoke behavior on the domain object or module instead of pulling raw fields out to branch in callers.
- Prefer **composition over inheritance**: compose React components via props/`children` and services via narrow interfaces; inherit (`extends`) only for a genuine "is-a" relationship (such as custom `Error` subclasses).
- Follow the **Law of Demeter**: talk to direct collaborators, not `a.b.c.do()` chains.
- Keep domain behavior out of React components, DOM scripts, HTTP route handlers, CLI entry points, and other presentation code. Wire concrete dependencies at the composition root (application bootstrap, server entry point, or dependency container/provider).
- Keep I/O, browser APIs, storage, network clients, and vendor/provider-specific details at system boundaries. Validate provider and client configuration fail-fast at initialization/startup rather than failing mid-request.
- Keep repository coding-agent instructions (`.github/`, `AGENTS.md`, `CLAUDE.md`) strictly separate from any product or runtime agent prompts and documentation.

### Functions and naming

- Keep functions, methods, and custom Hooks under **15 lines**, at a single level of abstraction.
- Keep parameter lists short (**three or fewer**); group related values into a typed parameter/options object. Avoid boolean flag parameters—use separate functions, discriminated unions, or explicit string literal unions.
- Separate **commands from queries (CQS)**: a function either performs an effect/state change or computes and returns a value, not both.
- Use **guard clauses** and fail fast. Avoid unnecessary wrapper helpers, deep nesting, complex branches, and imperative loops.
- Use named constants (`UPPER_SNAKE_CASE`) or `as const` union objects instead of magic values. Prefer typed `Readonly<Record<K, V>>` or `ReadonlyMap<K, V>` lookups over long conditional chains for finite mappings.
- Use descriptive names of at least three characters (`camelCase` for functions and variables, `PascalCase` for React components, types, and classes, `useCamelCase` for React Hooks). Use branded types or domain value objects instead of raw primitives for core domain concepts (IDs, URLs, money, tiers, statuses).
- Preserve existing public module exports, component prop names, API parameters, and external JSON field names (such as `projects.json` keys) when renaming would break compatibility; use descriptive names for new APIs and fields.
- Comments explain **why** (invariants, trade-offs, browser/runtime constraints), not **what**. Remove dead and commented-out code.

### Design patterns (GoF)

Use patterns wherever they improve modularity, testability, and extensibility. Applicable patterns in Node.js, TypeScript, and React codebases:

| Type | Pattern | Use for |
| --- | --- | --- |
| Creational | Factory | Selecting implementations by configuration or environment (API clients, storage backends, providers) |
| Structural | Adapter | Wrapping third-party SDKs, `fetch`/HTTP clients, browser storage, or external services behind domain interfaces |
| Structural | Facade | Simple entry points over multi-step subsystems, feature modules, or composition roots |
| Structural | Decorator / Middleware | Cross-cutting concerns (audit, auth, retries, caching, timing, logging) without changing core logic |
| Behavioral | Strategy | Swappable algorithms (filtering, search/ranking, validation policies, data sources) |
| Behavioral | Template Method / Custom Hook | Fixed workflow steps or UI lifecycles with pluggable hooks/callbacks |
| Behavioral | Chain of Responsibility | Sequential checks, request/event middleware pipelines, or release/validation gates |
| Behavioral | State | Lifecycle transitions with explicit rules using discriminated unions (`idle` \| `loading` \| `success` \| `error`) |
| Behavioral | Observer | Reacting to domain or UI events (`EventTarget`, Node `EventEmitter`, subscriptions) without tight coupling |

### Functional style

- Prefer **immutability**: TypeScript `readonly` properties, `ReadonlyArray<T>`, `as const`, `Object.freeze` where appropriate, and returning new objects/arrays (`map`, `filter`, `toSorted`, spread) instead of mutating inputs.
- Keep domain logic in **pure functions** without side effects; push network I/O, filesystem access, DOM manipulation, clocks/randomness, logging, and persistence to system edges.
- Never mutate function arguments, React props/state, or rely on hidden or module-global mutable state.
- Prefer declarative array pipelines (`map`, `filter`, `flatMap`, `reduce`) and small composable functions over stateful imperative loops where clearer.

## Node.js and TypeScript

- Follow the Node.js LTS version configured in CI/`.nvmrc`/`package.json` (`engines`, currently Node 24), ES Modules (`"type": "module"`), strict TypeScript (`strict: true`, `noUncheckedIndexedAccess`), and configured ESLint (`eslint.config.js` with `typescript-eslint`) rules. Avoid `any` and `@ts-ignore`; use `unknown` and narrow types explicitly.
- Put **all `import` statements at the top** of each module. Use explicit `import type` for type-only imports and use the `node:` protocol prefix (`node:fs/promises`, `node:path`, `node:crypto`) for Node.js built-in modules.
- Validate external and untrusted inputs (HTTP requests, `projects.json` and JSON catalogs, environment variables, third-party/model responses) at system boundaries using runtime schema validation (such as Zod) and parse into typed domain objects (**parse, don't validate**).
- Keep domain models and types in dedicated modules (such as `src/domain/` or `src/types/`), grouped by domain. Co-locate domain invariants and behavior with their models and preserve public exports when reorganizing files.
- Return typed readonly objects, classes, or discriminated `Result<T, E>` unions for structured outcomes. Use `Record<K, V>` or `Map<K, V>` for genuine key-value mappings; serialize to/from JSON only at system boundaries.
- Define HTTP/API request and response schemas explicitly. Validate incoming payloads at route boundaries and return typed response objects with standard HTTP status codes rather than hand-built, untyped JSON payloads.
- Use `async`/`await` consistently; never leave floating promises unawaited, propagate `AbortSignal` for cancellable I/O, and never block the Node.js event loop with synchronous I/O (`fs.readFileSync`, blocking crypto) after startup.
- Put domain behavior on its domain model or module; reserve `lib/` or `utils/` modules for general-purpose, domain-agnostic utilities.

## React component design

Grounded in the official React documentation ([Thinking in React](https://react.dev/learn/thinking-in-react), [Keeping Components Pure](https://react.dev/learn/keeping-components-pure), [Rules of React](https://react.dev/reference/rules), [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure), and [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)).

### Component hierarchy and one-way data flow

- Break UI into small, single-responsibility function components aligned with the shape of the domain/data model. Decompose components before they accumulate unrelated visual or stateful concerns.
- Separate **portable cross-app primitives** from **app-specific UI**:
  - `src/components/common/`: brand-consistent, domain-agnostic Opnworks design-system primitives (buttons, links, nav links, external links, filter pills, inputs, search bars, alerts, empty states) with **zero imports from app domain/feature modules**, ready for extraction into a shared Opnworks UI package.
  - `src/components/ui/` and feature folders (`layout/`, `projects/`, `ideas/`): components coupled to this application's layout, copy, or domain models.
- Build static, prop-driven views first before adding interactivity. Compose UIs with `children` and explicit slot props rather than deep prop drilling or component inheritance.
- Maintain strict **one-way data flow**: pass data down via read-only props and communicate user interactions upward via `on*` callback props wired to `handle*` event handlers.

### Purity and the Rules of React

- **Components and Hooks must be pure and idempotent**: given the same props, state, and context, a component must always return the same JSX.
- **Keep side effects out of render**: never mutate pre-existing variables, refs (`ref.current`), DOM nodes, props, state, Hook arguments/return values, or values already passed into JSX during rendering. Run side effects in event handlers or Effects.
- **React calls Components and Hooks**: render components exclusively via JSX (`<ProjectCard />`), never by calling component functions directly (`ProjectCard()`), and never pass Hooks around as regular values.
- **Follow the Rules of Hooks**: call `use*` Hooks unconditionally at the top level of React function components or custom Hooks—never inside loops, conditions, nested functions, or after early returns.
- Wrap application roots in `<StrictMode>` and enforce `eslint-plugin-react-hooks` to surface impure renders and missing cleanups early.

### State minimalism, structure, and ownership

- **Keep state minimal and DRY**: store only the minimal changing data required by the UI. Never store static constants, unmodified props, or derived values (filtered/sorted lists, counts, formatted labels) in `useState`—compute them directly during render.
- **Lift state to the closest common owner**: place shared state in the nearest common parent of all components that read it (or a dedicated state/context provider above them when tree depth warrants it).
- **Structure state to prevent bugs**:
  - Group state variables that always update together.
  - **Avoid contradictions and impossible states**: replace competing boolean flags (`isLoading`, `isError`, `isSuccess`) with a single discriminated union or `status` literal union (`'idle' | 'loading' | 'success' | 'error'`).
  - **Avoid duplicated state**: store selected item IDs (`selectedProjectId`) rather than duplicating item objects that can drift out of sync with the source list.
  - **Prefer flat state** over deeply nested structures so immutable updates remain simple and reliable.

### Effects, memoization, keys, and accessibility

- **Treat `useEffect` strictly as an escape hatch** for synchronizing a component with an external system (browser APIs, DOM listeners, timers, non-React widgets, or cancellable network synchronization).
- **Avoid unnecessary Effects**:
  - Do not use `useEffect` to transform or filter data for rendering—calculate it during render (and cache with `useMemo` only when the pure calculation is measurably expensive).
  - Do not use `useEffect` to handle user events—execute mutations, analytics, and submissions inside the triggering event handler where user intent is known.
  - Reset component subtree state on identity changes by passing an explicit `key` prop (`<Form key={itemId} />`) rather than resetting state inside an Effect.
- Every `useEffect` that subscribes, schedules timers, or fetches data must return an idempotent cleanup/abort function (`AbortController`, `removeEventListener`, `clearTimeout`).
- Use stable, unique domain identifiers for list `key` props—never array indices on reorderable/filterable lists and never values generated during render (`Math.random()`, `crypto.randomUUID()`).
- Render semantic, accessible HTML (`main`, `nav`, `section`, `button`, explicit `<label>`, `aria-*` attributes, keyboard navigation). Always include `rel="noreferrer"` on `target="_blank"` external links, and never pass unsanitized content to `dangerouslySetInnerHTML` or `innerHTML`.

## CI/CD, configuration, and deployment

- Keep GitHub Actions workflows in `.github/workflows/` concise, deterministic, and scoped to least-privilege `permissions:`.
- Standardize the Node.js version across CI and local tooling (Node 24 LTS), install dependencies reproducibly with `npm ci` and a committed `package-lock.json`, and review dependency upgrades separately from unrelated feature changes.
- Pin third-party GitHub Actions to trusted versions or commit SHAs. Never commit `node_modules/`, build outputs (`dist/`), IDE state (`.idea/`), `.env` files, or credentials.
- Separate configuration from code: read environment-specific values at startup/build boundaries, validate them fail-fast, and keep only safe placeholders in `.env.example`. Remember that client-bundled variables (`VITE_*` or static assets) are public—never place secrets, API keys, or private org identifiers in code, client bundles, tests, or docs.
- Gate merges to `main` on automated lint, type-check, test, and build checks. Verify GitHub Pages or Node server deployment impact before publishing, and document prerequisites, migration steps, and rollback/recovery procedures for stateful or breaking changes.

## Reliability and governance

- Throw specific typed `Error` subclasses and preserve root causes (`new DomainError("...", { cause: error })`) when translating exceptions across boundaries. Do not silently swallow failures; make fallbacks and degraded UI/API states visible, accessible, and tested.
- Log useful operational identifiers and context, never secrets, tokens, or sensitive personal content.
- Preserve input validation, XSS/CSRF protections, access controls, provenance, and review/release gates. Mark unsupported coding-agent claims explicitly as assumptions, and keep project catalog entries (`projects.json`) factual and grounded in each project's repository.
- Keep any runtime/product agent prompts versioned and evaluated against synthetic data; never include secrets or private user data in prompts, tests, or examples.

## Tests and changes

- Add deterministic unit and component tests for changed behavior, edge cases, and failure/error states (such as Vitest and React Testing Library querying via user-visible roles and labels rather than internal implementation details). Avoid live network calls and shared mutable state across tests; use fakes or request mocks (such as MSW) at boundaries.
- Run `npm run lint`, TypeScript type-checking (`npx tsc --noEmit` when `tsconfig.json` is present), and `npm test`; report explicitly if any check is not yet configured or cannot run. Set and enforce coverage thresholds once the test suite baseline is established.
- Keep changes tightly scoped and surgical. Never automatically `git commit` or `git push` changes from coding agents unless explicitly requested by the user. Update `README.md`, `CONTRIBUTING.md`, `ARCHITECTURE.md`, `projects.json`, or ADRs whenever behavior, catalog entries, or architecture change; report any checks that could not be run.
- Review readability, TypeScript types, React purity/state rules, accessibility, error handling, security/governance impact, tests, and documentation consistency before completing work.

## Initial improvements

- Expand `eslint.config.js` to lint `.js`/`.jsx` alongside `.ts`/`.tsx`, add `eslint-plugin-react-hooks`, and select and enforce a formatter (Prettier).
- Add `tsconfig.json` with `strict: true`, configure Vitest and React Testing Library for `npm test`, and add CI checks for type-checking, tests, and production builds alongside `npm run lint`.
- Ensure fetch and runtime failure states surface clear, tested user-facing error states rather than console-only failures.
- Establish quality gates and test coverage baselines as the React and Node.js implementation lands.
