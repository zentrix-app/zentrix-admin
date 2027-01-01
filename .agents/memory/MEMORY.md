# Memory Index

## Project

- [project] Dedicated branch for major code changes (feature/_, fix/_), PRs go to `dev` → project-conventions.md
- [project] Code and mobile rules live in AGENTS.md, visual rules in DESIGN.md → project-conventions.md
- [project] Package manager is pnpm; Bun only runs the unit tests (`bun test`) → project-conventions.md
- [project] Checks before a PR: `pnpm lint`, `pnpm format:check`, `bun test`, `pnpm build` → project-conventions.md
- [project] Light theme by default, teal primary, tokens in src/styles/zentrix.css → tech-decisions.md
- [project] Phones: bottom tab bar, cards for lists people act on, side-scrolling lookup tables → tech-decisions.md
- [project] Functional spec has 4 subsystem roots covering affiliate, ledger, broker contract and RBAC → tech-decisions.md
