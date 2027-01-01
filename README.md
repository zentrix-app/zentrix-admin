# Zentrix Admin Console

Internal operator control plane for Zentrix: tenant and broker operations, withdrawals, statements, member hierarchy, team access, notifications, billing, and feature flags. The Next.js 16 app (React 19, TypeScript) listens on port `3001`; its BFF proxies browser requests to backend services.

## System flow

The browser calls same-origin `/api/*` route handlers. The BFF forwards requests to `zentrix-backend-go` and `zentrix-broker`, keeping upstream credentials server-side. Admin authentication uses email/password and TOTP; `src/proxy.ts` protects routes and refreshes sessions.

### Login and session refresh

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

## Development

Requires pnpm (see `package.json`). Configure upstream URLs using `.env.example`; local defaults target the backend at `http://localhost:8080` and broker service at `http://localhost:8082`.

```bash
pnpm install
pnpm dev
```

The app is served at `http://localhost:3001`. For LAN Docker Compose, run `docker compose -f docker-compose.lan.yml up -d --build`.

Useful commands:

```bash
pnpm build
pnpm lint:strict
pnpm format:check
bun test
```

`bun test` runs unit tests when Bun is installed.

### Security settings

| Variable                   | Purpose                                                                                                                                                                                                                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ADMIN_APP_ORIGIN`         | Exact origin(s) admins open, comma-separated. Writes, login and logout from elsewhere get `403`. A default port may be written or left out. Required in production: without it every write is refused, and each invalid entry is ignored with an error at startup. Development defaults to localhost. |
| `TRUSTED_CLIENT_IP_HEADER` | Header that carries the client IP set by your ingress. Empty by default: no client address is forwarded, and the audit log shows this server's address.                                                                                                                                               |

Before setting `TRUSTED_CLIENT_IP_HEADER`, the ingress must overwrite that header on every request with the address of the connecting client (nginx: `proxy_set_header X-Real-IP $remote_addr;`), and port `3001` must be reachable only through the ingress. The value must be one IP address; lists are ignored. A setting that is not a valid header name is ignored with an error at startup.

Session cookies are `Secure` in production, so any address other than `localhost` needs HTTPS.

## Sign-in

The backend decides how admins sign in, and the login page follows it. With `ADMIN_LOGIN_EMAILS` set on the backend, only those addresses are admins and each signs in with a code sent by email. Without it, admins use email, password and a TOTP code.

## Deployment

GitHub Actions deploys successful pushes to `dev` when `STAGING_ADMIN_ORIGIN` is configured, and to `main` when `PRODUCTION_ADMIN_ORIGIN` is configured. The admin is exposed through a dedicated Cloudflare Tunnel, behind a gate that asks for its own username and password before the admin login. The deployment checks health and attempts to restore the previous image if the new one fails. See the [setup and operations runbook](docs/deploy.md).

## Canonical docs

- [Admin functional specification](docs/business/zentrix-admin-functional-spec.md)
- [Data sources](docs/data-sources.md)
- [Deployment setup and operations](docs/deploy.md)
