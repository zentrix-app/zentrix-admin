---
type: project
created: 2026-07-18
updated: 2026-07-18
---

# Technical Decisions

- Component metadata uses SemVer while the toolkit release keeps CalVer.
- `manifest.json` and `manifest.lock.json` must remain synchronized with component frontmatter.
- Business specification format: structured Markdown (`docs/business/zentrix-admin-functional-spec.md`) following 4 user/subsystem roots (Super Admin, Tenant/Broker, Affiliate Tree, Finance/Payouts) and integrating the Go backend data contract & commission engine.
