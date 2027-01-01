---
type: project
created: 2026-07-18
updated: 2027-01-01
---

# Technical Decisions

- Theme: light for everyone without a saved choice, dark through `data-theme='dark'`. The admin keeps its own teal primary (`--z-primary`) instead of the brand green of `zentrix-frontend`.
- Phones (2026-12-27): withdrawals, KYC and support come first. Under 900px a bottom tab bar replaces the sidebar. Lists people act on become cards; lookup tables keep their columns and scroll sideways, so figures stay comparable.
- Approving money on a phone always takes a visible button and the typed code. No swipe to approve, no PWA, no push notifications.
- The phone layout is measured with made-up data at 390×844; results are in `mobile-responsive.md`.
- Business specification format: structured Markdown (`docs/business/zentrix-admin-functional-spec.md`) following 4 user/subsystem roots (Super Admin, Tenant/Broker, Affiliate Tree, Finance/Payouts) and integrating the Go backend data contract & commission engine.
