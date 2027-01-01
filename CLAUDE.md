# CLAUDE.md

@AGENTS.md
@.github/coding-standard.md

## Claude Code workflow notes

- Always follow every architectural, Node.js/TypeScript, React, CI/CD, security, and testing rule imported above from `AGENTS.md` and `.github/coding-standard.md`.
- Keep changes surgical and scoped to the request. Do not commit, push, or modify external resources unless explicitly asked by the user.
- Verify changes with `npm run lint` (and `npx tsc --noEmit` / `npm test` when configured), and explicitly report any check that cannot run.
