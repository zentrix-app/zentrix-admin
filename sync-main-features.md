# Sync Plan: Port Features from `main` to `dev`

> **Branch Target:** `dev` (HEAD)  
> **Source Reference:** `origin/main` (`d5600f3`)  
> **Compliance:** 100% `AGENTS.md` standards & `pnpm` ecosystem

---

## 1. Context & Objective

Commit `3e71ab2` on branch `dev` introduced pnpm, Next.js 16.4, TanStack Form, and `AGENTS.md` rules, but wiped out the pre-existing admin console features present on `origin/main`.
This plan restores all business domains, auth flows, and layouts while refactoring them to strictly satisfy all 15 rules in `AGENTS.md`.

---

## 2. Task Breakdown

### Task 1: Package & Tooling Alignment

- **Files:** `package.json`, `pnpm-lock.yaml`, `.oxlintrc.json`, `.oxfmtrc.json`, `.husky/*`, `Dockerfile`, `docker-compose.lan.yml`, `.env.example`
- **Actions:**
  - Add missing production runtime packages via pnpm (`sonner`, `next-intl`, `recharts`, `cmdk`, `date-fns`, `zustand`, `@radix-ui/*` primitives).
  - Add and configure dev tools: `oxlint`, `oxfmt`, `husky`, `lint-staged`.
  - Restore Docker containerization and environment sample files.
- **Verification:** `pnpm install` succeeds without dependency conflicts; `pnpm oxlint` runs.

### Task 2: Missing UI Primitives & Design Token Consistency

- **Files:** `src/components/ui/` (`sonner.tsx`, `avatar.tsx`, `breadcrumb.tsx`, `sheet.tsx`, `sidebar.tsx`, `tooltip.tsx`, `chart.tsx`, `badge.tsx`, etc.)
- **Actions:**
  - Port necessary Radix UI wrappers from `main`.
  - Ensure styling uses pure Tailwind CSS v4 variables defined in `src/styles/zentrix.css` (no ad-hoc CSS classes).
  - Verify all icons reference `@/components/icons`.
- **Verification:** Components export clean TypeScript types with zero missing imports.

### Task 3: Auth Gateway & Route Protection

- **Files:** `src/lib/auth/*`, `src/lib/gateway/*`, `src/hooks/use-admin-auth.ts`, `src/proxy.ts`, `src/app/login/page.tsx`, `src/app/api/auth/[...path]/route.ts`
- **Actions:**
  - Port JWT handlers, auth state context, and token refresh logic.
  - Implement Next.js 16 route protection in `src/proxy.ts` (Rule 9).
  - Port login page with TanStack Form / `useAppForm` pattern (Rule 7).
- **Verification:** Unauthenticated requests redirect to `/login`; authenticated tokens bypass proxy.

### Task 4: Service Layer & Domain Features (Payouts & Wallet)

- **Files:**
  - `src/features/payout/*` (`types.ts`, `service.ts`, `queries.ts`, `fallback.ts`, `mock.ts`, components)
  - `src/features/wallet/*` (`types.ts`, `service.ts`, `queries.ts`, `fallback.ts`, `mock.ts`)
  - `src/lib/services/*` (`base.service.ts`, `payout.service.ts`, `wallet.service.ts`)
- **Actions:**
  - Refactor `PayoutStatus` from string union to TypeScript `enum` (Rule 15).
  - Structure data layer strictly as `types.ts` → `service.ts` → `queries.ts` (Rule 8).
  - Replace any array lookups / if-else status checks with Map/Record dictionaries (Rule 13).
  - Ensure zero direct imports from `@tabler/icons-react` (Rule 5).
- **Verification:** TypeScript compiles without errors; React Query hooks fetch correctly with mock fallbacks.

### Task 5: Admin Shell & Dashboard Pages

- **Files:**
  - `src/app/(dashboard)/layout.tsx`
  - `src/app/(dashboard)/page.tsx`
  - `src/app/(dashboard)/payouts/page.tsx`
  - `src/app/(dashboard)/tenants/page.tsx`
  - `src/app/(dashboard)/tree/page.tsx`
  - `src/config/admin-nav-config.ts`
  - `scripts/tenant-cli.ts`
- **Actions:**
  - Port the admin dashboard shell layout with responsive sidebar and navigation items.
  - Use `PageContainer` props (`pageTitle`, `pageDescription`, `pageHeaderAction`) across all pages (Rule 6).
  - Break down large page components to satisfy the < 150-200 line constraint (Rule 11).
- **Verification:** Visiting `/`, `/payouts`, `/tenants`, `/tree` renders clean layouts with active route indicators.

### Task 6: Internationalization & Localization (i18n)

- **Files:** `src/i18n/*`, `src/locales/en.json`, `src/locales/vi.json`, `src/components/layout/language-switcher.tsx`
- **Actions:**
  - Port `next-intl` request handler and locale JSON files.
  - Integrate language switcher into header without breaking existing layout props.
- **Verification:** Changing language between `vi` and `en` updates translations.

### Task 7: Verification & Quality Gate

- **Actions:**
  - Run type checking: `pnpm tsc --noEmit`.
  - Run code quality audit: `pnpm lint` / `pnpm oxlint`.
  - Execute auth unit tests: `pnpm test`.
  - Test production bundle build: `pnpm build`.
- **Verification:** Zero type errors, zero lint warnings, build succeeds.
