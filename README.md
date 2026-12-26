# Zentrix Admin Console

> Internal LAN Super Admin & Operator Console for the Zentrix platform, built with Next.js 16 (App Router), React 19, Tailwind CSS v4, and TypeScript.

---

## Overview

`zentrix-admin` is the operator-facing control plane used to monitor brokers/tenants, F1 agents, daily statements, on-chain USDT BEP-20 withdrawals, members (F0/F1/F2), team permissions, notifications, billing, and feature flags. It runs on port `3001` (LAN / Docker Compose) and proxies all backend calls through a Next.js Backend-For-Frontend (BFF) gateway.

- **Local / LAN Port**: `3001`
- **Localization**: `next-intl` (`vi` default, `en`) via `NEXT_LOCALE` cookie
- **Auth Model**: Native Go Admin Auth (email + password + TOTP 2FA) with `httpOnly` cookies and Next.js 16 `src/proxy.ts`

---

## Architecture & Operational Flows

### 1. Admin Auth & `src/proxy.ts` Session Refresh Flow

Next.js 16 route protection lives in `src/proxy.ts` (no `middleware.ts`). It validates the JWT access cookie on every non-static, non-`/api` request and silently refreshes expired sessions via `auth-svc`.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Operator / Admin
    participant Browser as Browser UI
    participant Proxy as Next.js 16 Proxy (src/proxy.ts)
    participant BFF as BFF (/api/auth/[...path])
    participant Backend as zentrix-backend-go (:8080)

    Admin->>Browser: Open /login & submit credentials + 2FA TOTP
    Browser->>BFF: POST /api/auth/login
    BFF->>Backend: Forward to /api/v1/auth/admin/login
    Backend-->>BFF: Access Token + Refresh Token (RS256)
    BFF-->>Browser: Set httpOnly cookies (access & refresh)

    Admin->>Browser: Navigate to /withdrawals (or any dashboard route)
    Browser->>Proxy: GET /withdrawals
    alt Access token valid (or dev sim login enabled)
        Proxy-->>Browser: Allow request -> Render page
    else Access token missing/expired & Refresh token present
        Proxy->>Backend: POST /api/v1/auth/token/refresh
        alt Refresh succeeds
            Backend-->>Proxy: New token pair
            Proxy-->>Browser: Update cookies & allow request
        else Refresh fails
            Proxy-->>Browser: Redirect /login (cookies kept)
        end
    else No valid token
        Proxy-->>Browser: Redirect /login
    end
```

Parallel requests with the same refresh token share one renewal per server process. `/login` asks `auth-svc` whether the session is still live: a live one goes to `/`, a dead one gets its cookies cleared and sees the form.

### 2. BFF Gateway Proxy & Feature Data Flow

Browser code never calls backend microservices directly or holds upstream API keys. All requests flow through `src/app/api/*/[...path]/route.ts` using `SERVICE_CONFIGS` in `src/lib/gateway/constants.ts`.

```mermaid
flowchart LR
    subgraph Client["Browser (React 19 + TanStack Query)"]
        Page["Dashboard Pages\nsrc/app/(dashboard)/*"]
        Feature["Feature Modules\nsrc/features/*/ (types -> service -> queries)"]
        Page --> Feature
    end

    subgraph BFF["Next.js 16 BFF Gateway (:3001)"]
        AuthAPI["/api/auth/[...path]"]
        WalletAPI["/api/wallet/[...path]"]
        PayoutAPI["/api/payout/[...path]"]
        BrokerAPI["/api/broker/[...path]"]
    end

    subgraph Upstream["Upstream Services"]
        GoBE["zentrix-backend-go (:8080)\n/api/v1/auth | /wallet | /payouts | /analytics | /stream"]
        BrokerSvc["zentrix-broker\n/api/v1/brokers"]
    end

    Feature --> AuthAPI & WalletAPI & PayoutAPI & BrokerAPI
    AuthAPI & WalletAPI & PayoutAPI -->|"JWT + optional X-*-API-Key"| GoBE
    BrokerAPI -->|"JWT + optional X-Broker-API-Key"| BrokerSvc
```

---

## Routes & Feature Modules

| Group          | Route                                            | Purpose                                                       |
| -------------- | ------------------------------------------------ | ------------------------------------------------------------- |
| **Auth**       | `/login`                                         | Admin login form with TOTP 2FA input                          |
| **Analytics**  | `/`                                              | Platform overview (commissions, volume, members, withdrawals) |
| **Analytics**  | `/agents`                                        | F1 agent leaderboard by rebate, volume, and traders           |
| **Operations** | `/tenants`, `/tenants/new`, `/tenants/[code]`    | Partner broker tenants, connectivity, hot wallets, F0 setup   |
| **Operations** | `/withdrawals`                                   | Monitor on-chain withdrawals, confirm or refund               |
| **Operations** | `/statements`                                    | Daily broker statements, re-pull or upload CSV                |
| **Operations** | `/members`                                       | Lookup F0/F1/F2 hierarchy and trading accounts                |
| **System**     | `/team`, `/audit`                                | Operator team, roles, tenant scope, and audit log             |
| **System**     | `/notifications`                                 | Email & in-app notification templates                         |
| **Commercial** | `/plans`, `/usage`, `/billing`, `/feature-flags` | SaaS plans, usage metering, billing, and feature flags        |

---

## Project Structure

```text
src/
├── proxy.ts                    # Next.js 16 route protection & silent token refresh
├── app/
│   ├── login/                  # Login + TOTP UI
│   ├── (dashboard)/            # Authenticated operator console routes
│   └── api/                    # BFF proxy routes: auth, broker, payout, wallet
├── components/                 # Shared UI primitives (ui/, layout/, kbar/, zentrix/)
├── config/                     # Navigation & route constants (admin-nav-config.ts)
├── features/                   # Domain modules (agents, analytics, billing, flags, members, ...)
├── hooks/                      # Auth, mobile, and clock hooks
├── i18n/ & locales/            # next-intl config + vi.json / en.json
└── lib/                        # Auth cookies/JWT helpers, gateway proxy, query client, utils
tests/unit/                     # Unit tests (admin-auth, gateway-proxy, proxy-auth)
docs/business/                  # Admin functional spec & functional tree
```

---

## Getting Started

### 1. Install & Run Locally

```bash
pnpm install
pnpm dev          # Starts Next.js dev server on http://localhost:3001
```

### 2. Environment Variables

Configure upstream targets (defaults to `http://localhost:8080` via `BACKEND_API_URL`):

```env
BACKEND_API_URL=http://localhost:8080
AUTH_SERVICE_URL=http://localhost:8080
WALLET_SERVICE_URL=http://localhost:8080
PAYOUT_SERVICE_URL=http://localhost:8080
# broker-svc (zentrix-broker), not the monolith
BROKER_SERVICE_URL=http://localhost:8082
ANALYTICS_SERVICE_URL=http://localhost:8080
STREAM_SERVICE_URL=http://localhost:8080
# Optional server-side API keys (X-*-API-Key)
AUTH_SERVICE_API_KEY=
WALLET_SERVICE_API_KEY=
PAYOUT_SERVICE_API_KEY=
BROKER_SERVICE_API_KEY=
```

#### Security settings

| Variable                   | Purpose                                                                                                                                                                                                                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ADMIN_APP_ORIGIN`         | Exact origin(s) admins open, comma-separated. Writes, login and logout from elsewhere get `403`. A default port may be written or left out. Required in production: without it every write is refused, and each invalid entry is ignored with an error at startup. Development defaults to localhost. |
| `TRUSTED_CLIENT_IP_HEADER` | Header that carries the client IP set by your ingress. Empty by default: no client address is forwarded, and the audit log shows this server's address.                                                                                                                                               |

Before setting `TRUSTED_CLIENT_IP_HEADER`, the ingress must overwrite that header on every request with the address of the connecting client (nginx: `proxy_set_header X-Real-IP $remote_addr;`), and port `3001` must be reachable only through the ingress. The value must be one IP address; lists are ignored. A setting that is not a valid header name is ignored with an error at startup.

Session cookies are `Secure` in production, so any address other than `localhost` needs HTTPS.

### 3. Run via Docker Compose (LAN)

```bash
docker compose -f docker-compose.lan.yml up -d --build
```

The container exposes port `3001` and points upstream service URLs to `http://host.docker.internal:8080` (broker-svc: `:8082`).

### 4. Staging

Merges to `dev` deploy to staging behind Cloudflare Access once it is configured: see [Deploy staging](docs/deploy-staging.md).

---

## Available Scripts

| Command             | Description                             |
| ------------------- | --------------------------------------- |
| `pnpm dev`          | Start development server on port `3001` |
| `pnpm build`        | Build production Next.js bundle         |
| `pnpm start`        | Start production server on port `3001`  |
| `pnpm lint`         | Run `oxlint`                            |
| `pnpm lint:eslint`  | Run `next lint`                         |
| `pnpm lint:strict`  | Run `oxlint --deny-warnings`            |
| `pnpm lint:fix`     | Run `oxlint --fix` and format           |
| `pnpm format`       | Format codebase with `oxfmt`            |
| `pnpm format:check` | Check formatting with `oxfmt`           |

Unit tests live under `tests/unit/` and can be executed with Bun (`bun test`) if installed locally.

---

## Related Documentation

- [Admin Functional Spec](docs/business/zentrix-admin-functional-spec.md)
- [Engineering Conventions (AGENTS.md)](AGENTS.md)
- Backend API: `zentrix-backend-go`
- Broker Service: `zentrix-broker`
