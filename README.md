# Zentrix Admin Console

Operator console for the Zentrix affiliate rebate platform: partner brokers, withdrawals, statement reconciliation, members, KYC, support, billing, and role-based access. Built with Next.js 16, React 19 and TypeScript, and deployed to Cloudflare Workers. Every request to a backend service goes through the app's own BFF.

| Environment | Address                              | Deployed from |
| ----------- | ------------------------------------ | ------------- |
| Production  | `https://admin.zentrix.cash`         | `main`        |
| Staging     | `https://staging-admin.zentrix.cash` | `dev`         |
| Local       | `http://localhost:3001`              |               |

## Modules

| Group                 | Routes                                                               | What operators do there                                                                                            |
| --------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Analytics             | `/`, `/agents`                                                       | Follow commission, volume, members and withdrawals across brokers; rank F1 agents                                  |
| Operations            | `/tenants`, `/withdrawals`, `/vault`, `/members`, `/kyc`, `/support` | Manage partner brokers, settle withdrawals, watch the on-chain vault, look up F0/F1/F2, review KYC, answer tickets |
| Reconciliation & data | `/settlements`, `/statements`, `/reconciliation`, `/ingest-failures` | Settle with brokers, pull or upload statements, compare them with recorded trades, retry refused rows              |
| Platform              | `/plans`, `/usage`, `/billing`                                       | Manage service plans, check usage against plan limits, review invoices and revenue, record payments                |
| System                | `/feature-flags`, `/emails`, `/team`, `/audit`                       | Toggle features per broker, edit system emails, manage admins and roles, read the audit log                        |

Routes and groups are defined in `src/config/admin-nav-config.ts`. The endpoints behind each page are listed in [Data sources](docs/data-sources.md).

### Roles

| Role          | Access                                                                                                                                               |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TENANT`      | A partner broker's own data, read-only, plus sending statement files for review                                                                      |
| `OPERATOR`    | Daily operations: withdrawals, members, KYC, support, statement pulls and refused rows                                                               |
| `SUPER_ADMIN` | Everything an operator can do, plus direct statement uploads, brokers, settlements, balance adjustments, billing, feature flags, emails and the team |

`src/features/team/capabilities.ts` only hides what the backend would refuse. The backend checks the role on every call.

## System flow

The browser calls same-origin `/api/*` route handlers. The BFF forwards requests to `zentrix-backend-go` and `zentrix-broker`, keeping session tokens and upstream API keys server-side. `src/proxy.ts` protects pages and refreshes sessions; API routes check the session themselves.

### Login and session refresh

The backend decides how admins sign in, and the login page follows it:

- **Email code:** with `ADMIN_LOGIN_EMAILS` set on the backend, only those addresses are admins, and each signs in with a code sent by email. The diagram shows this flow.
- **Password:** without it, admins use email, password and a TOTP code through `/api/auth/login`.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Operator / Admin
    participant Browser as Browser UI
    participant Proxy as Next.js 16 Proxy (src/proxy.ts)
    participant BFF as BFF (/api/auth/[...path])
    participant Backend as zentrix-backend-go (:8080)

    Admin->>Browser: Open /login & submit email
    Browser->>BFF: POST /api/auth/login-code
    BFF->>Backend: Forward to /api/v1/auth/admin/login/code
    Backend-->>Admin: Email an 8-digit code
    Admin->>Browser: Submit the code
    Browser->>BFF: POST /api/auth/login-verify
    BFF->>Backend: Forward to /api/v1/auth/admin/login/verify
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

### BFF gateway

```mermaid
flowchart LR
    subgraph Client["Browser (React 19 + TanStack Query)"]
        Page["Dashboard Pages\nsrc/app/(dashboard)/*"]
        Feature["Feature Modules\nsrc/features/*/ (types -> service -> queries)"]
        Page --> Feature
    end

    subgraph BFF["Next.js 16 BFF Gateway (:3001)"]
        AdminAPI["/api/admin/[...path]"]
        AuthAPI["/api/auth/[...path]"]
        WalletAPI["/api/wallet/[...path]"]
        PayoutAPI["/api/payout/[...path]"]
        BrokerAPI["/api/broker/[...path]"]
        VaultAPI["/api/vault"]
    end

    subgraph Upstream["Upstream Services"]
        GoBE["zentrix-backend-go (:8080)\n/api/v1/admin | /auth | /wallet | /payouts"]
        BrokerSvc["zentrix-broker (:8082)\n/api/v1/brokers"]
        Chain["BNB Smart Chain RPC\nZentrixRebateVault"]
    end

    Feature --> AdminAPI & AuthAPI & WalletAPI & PayoutAPI & BrokerAPI & VaultAPI
    AdminAPI -->|"JWT"| GoBE
    AuthAPI & WalletAPI & PayoutAPI -->|"JWT + optional X-*-API-Key"| GoBE
    BrokerAPI -->|"JWT + optional X-Broker-API-Key"| BrokerSvc
    VaultAPI -->|"Session and role check"| GoBE
    VaultAPI -->|"Read only"| Chain
```

## Development

Requires Node.js 22 and pnpm (version in `package.json`). Unit tests also need Bun.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

The app is served at `http://localhost:3001`. By default it expects `zentrix-backend-go` at `http://localhost:8080` and `broker-svc` from `zentrix-broker` at `http://localhost:8082`. The Vault page reads the BSC testnet vault set in `.env.example`.

Checks:

```bash
pnpm lint:strict
pnpm format:check
pnpm build
bun test
```

To self-host with Docker instead of Cloudflare, run `docker compose -f docker-compose.lan.yml up -d --build` and read the security settings below first.

### Security settings

| Variable                   | Purpose                                                                                                                                                                                                                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ADMIN_APP_ORIGIN`         | Exact origin(s) admins open, comma-separated. Writes, login and logout from elsewhere get `403`. A default port may be written or left out. Required in production: without it every write is refused, and each invalid entry is ignored with an error at startup. Development defaults to localhost. |
| `TRUSTED_CLIENT_IP_HEADER` | Header that carries the client IP set by your ingress. Empty by default: no client address is forwarded, and the audit log shows this server's address.                                                                                                                                               |

Before setting `TRUSTED_CLIENT_IP_HEADER`, the ingress must overwrite that header on every request with the address of the connecting client (nginx: `proxy_set_header X-Real-IP $remote_addr;`), and port `3001` must be reachable only through the ingress. The value must be one IP address; lists are ignored. A setting that is not a valid header name is ignored with an error at startup.

Session cookies are `Secure` in production, so any address other than `localhost` needs HTTPS.

## Deployment

`.github/workflows/deploy-cloudflare.yml` deploys a push to `dev` to staging and a push to `main` to production. Pushes that only change Markdown, `docs/` or `.agents/` are skipped. Settings are in `wrangler.jsonc`; setup, rollback and logs are in the [deployment runbook](docs/deploy.md).

Both environments are configured with the vault on BSC testnet.

## Canonical docs

- [Admin functional specification](docs/business/zentrix-admin-functional-spec.md)
- [Data sources](docs/data-sources.md)
- [Deployment setup and operations](docs/deploy.md)
