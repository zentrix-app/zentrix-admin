---
type: project
created: 2026-05-25
updated: 2027-01-01
---

# Project Conventions

## Git Workflow

- Always create a new dedicated branch for major code changes.
- Branch name format should follow: `feature/[task-slug]` or `fix/[bug-slug]`.
- Pull requests go to `dev`; `main` only receives `dev`.

## Agent Setup

- The rule setup follows `zentrix-frontend`: `CLAUDE.md` loads `AGENTS.md`, the six files in `.agents/rules/` and this memory.
- The numbered notes in `AGENTS.md` match `zentrix-frontend`. The `Mobile` section is for the admin only, because its breakpoints and primitives differ.

## Tooling

- pnpm installs and runs scripts. Bun is only the unit test runner (`bun test`).
- CI runs `pnpm lint`, `pnpm format:check` and `pnpm build`. It does not run the unit tests, so run `bun test` by hand.
