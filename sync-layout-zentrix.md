# Sync Plan: Layout & Style Alignment with `zentrix-frontend`

> **Target:** `zentrix-admin`  
> **Reference:** `zentrix-frontend` (`/home/verno/projects/personal/learn/zentrix/zentrix-frontend`)  
> **Compliance:** 100% `AGENTS.md`, Zentrix Design Tokens (`--z-*`), Next.js 16

---

## 1. Context & Objective

`zentrix-frontend` features a refined, high-performance portal layout:

- Permanent Dark Theme with `--z-bg`, `--z-side`, `--z-surface`, `--z-primary` tokens.
- Professional `AppSidebar` with grouped navigation items, active pill styles, and user profile card.
- Modern `Header` with `KBar` search shortcut (`Ctrl+K`), language switcher, and status indicators.
- Zentrix Primitives: `ZCard`, `ZGrid`, `zSpan`, `MetricCard`, `StatusBadge`, and smooth entrance `motion.tsx`.

This plan ports and adapts these layout components to `zentrix-admin` to achieve 100% UI consistency across the Zentrix ecosystem.

---

## 2. Task Breakdown

### Task 1: Port Zentrix Primitives & Motion

- **Files:**
  - `src/lib/format-number.ts` (number grouping & currency formatting)
  - `src/components/zentrix/primitives.tsx` (`ZCard`, `ZCardHeader`, `ZGrid`, `zSpan`, `MetricCard`, `ZButton`, `ZAvatar`)
  - `src/components/zentrix/motion.tsx` (`MotionMain`, `usePop`, entrance stagger animations)
  - `src/components/zentrix/breadcrumb.tsx`
  - `src/components/zentrix/segmented.tsx`
  - `src/components/zentrix/sparkline.tsx`
- **Actions:**
  - Install `@gsap/react` and `gsap` via `pnpm`.
  - Copy and adapt `src/components/zentrix/*` to `zentrix-admin`.
- **Verification:** Primitives compile with zero TypeScript errors.

### Task 2: Install & Configure KBar Command Palette

- **Files:** `src/components/kbar/*` (`index.tsx`, `render-result.tsx`, `result-item.tsx`)
- **Actions:**
  - Ensure `kbar` package is installed.
  - Configure admin shortcut actions:
    - Go to Overview (`/`)
    - Go to Payouts (`/payouts`)
    - Go to Tenants (`/tenants`)
    - Go to Tree (`/tree`)
    - Switch Language / Logout
- **Verification:** Pressing `Cmd+K` or `Ctrl+K` opens the command palette.

### Task 3: Build AppSidebar & Header for Admin

- **Files:**
  - `src/config/admin-nav-config.ts` (grouped admin navigation)
  - `src/components/layout/app-sidebar.tsx`
  - `src/components/layout/header.tsx`
  - `src/components/layout/theme-toggle.tsx`
- **Actions:**
  - Port `AppSidebar` from `zentrix-frontend`, replacing client routes with Admin routes.
  - Implement Super Admin profile in sidebar footer.
  - Port `Header` with KBar trigger, LanguageSwitcher, and LAN connection status badge.
- **Verification:** Sidebar renders navigation items with active highlighting; Header displays search bar.

### Task 4: Refactor Dashboard Shell Layout

- **Files:** `src/app/(dashboard)/layout.tsx`
- **Actions:**
  - Wrap layout in `<KBar>`.
  - Use `div.bg-z-bg.text-z-fg.min-h-screen.flex` shell structure matching `zentrix-frontend`.
  - Embed `AppSidebar` + `Header` + `children`.
- **Verification:** Shell displays full-width responsive dashboard layout with zero visual regressions.

### Task 5: Refactor Dashboard Pages with Zentrix Primitives

- **Files:**
  - `src/app/(dashboard)/page.tsx`
  - `src/app/(dashboard)/payouts/page.tsx`
  - `src/app/(dashboard)/tenants/page.tsx`
  - `src/app/(dashboard)/tree/page.tsx`
- **Actions:**
  - Replace basic cards with `ZCard`, `ZGrid`, and `MetricCard`.
  - Apply `--z-*` tokens and neon primary borders (`border-z-primary-line`).
  - Maintain all existing query hooks and mutation actions intact.
- **Verification:** All admin operational features (payout approve, tenant F0 setting, tree query) render in Zentrix style.

### Task 6: Verification & Build Quality Gate

- **Actions:**
  - Run `pnpm tsc --noEmit`.
  - Run `pnpm oxlint --quiet`.
  - Run unit tests: `bun test tests/unit/admin-auth.test.ts`.
  - Run production build: `pnpm build`.
- **Verification:** Zero type errors, zero lint warnings, build succeeds.
