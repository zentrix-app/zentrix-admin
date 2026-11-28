import { NextResponse, type NextRequest } from 'next/server';
import { SERVICE_CONFIGS } from '@/lib/gateway/constants';
import {
  ACCESS_TOKEN_MAX_AGE_SECONDS,
  ADMIN_ACCESS_COOKIE,
  ADMIN_REFRESH_COOKIE,
  BASE_COOKIE_OPTIONS,
  DEFAULT_AUTH_BACKEND_URL,
  DEFAULT_AUTH_PREFIX,
  REFRESH_TOKEN_MAX_AGE_SECONDS,
  SIM_ACCESS_TOKEN,
  SIM_LOGIN_ENABLED
} from '@/lib/auth/constants';
import { isUsableAccessToken } from '@/lib/auth/jwt';

/**
 * Route protection and proxy logic for Next.js 16.
 * Note: AGENTS.md Rule 9 mandates using `src/proxy.ts` instead of `middleware.ts`.
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Static assets and internal next requests
  if (pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname.includes('.')) {
    return NextResponse.next();
  }

  const adminAccessToken = req.cookies.get(ADMIN_ACCESS_COOKIE)?.value;
  const adminRefreshToken = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value;

  if (pathname === '/login') {
    if (adminAccessToken || adminRefreshToken) {
      return NextResponse.redirect(new URL('/', req.url));
    }
    return NextResponse.next();
  }

  // Protect all other routes: the access token must be a non-expired JWT
  // (or the dev-only simulation token when sim login is enabled).
  const hasValidAccess =
    !!adminAccessToken &&
    (isUsableAccessToken(adminAccessToken) ||
      (SIM_LOGIN_ENABLED && adminAccessToken === SIM_ACCESS_TOKEN));

  if (!hasValidAccess) {
    if (adminRefreshToken) {
      try {
        const authBase =
          (SERVICE_CONFIGS.AUTH.baseUrl || DEFAULT_AUTH_BACKEND_URL) +
          (SERVICE_CONFIGS.AUTH.prefix || DEFAULT_AUTH_PREFIX);
        const refreshRes = await fetch(`${authBase}/token/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: adminRefreshToken })
        });

        if (refreshRes.ok) {
          const json = await refreshRes.json().catch(() => null);
          const newTokens = json?.data;
          if (newTokens?.access_token && newTokens?.refresh_token) {
            const res = NextResponse.next();
            const base = BASE_COOKIE_OPTIONS;
            res.cookies.set(ADMIN_ACCESS_COOKIE, newTokens.access_token, {
              ...base,
              maxAge: ACCESS_TOKEN_MAX_AGE_SECONDS
            });
            res.cookies.set(ADMIN_REFRESH_COOKIE, newTokens.refresh_token, {
              ...base,
              maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS
            });
            return res;
          }
        }
      } catch {
        // Fall through to redirect
      }
    }

    const loginUrl = new URL('/login', req.url);
    const res = NextResponse.redirect(loginUrl);
    res.cookies.set(ADMIN_ACCESS_COOKIE, '', { path: '/', maxAge: 0 });
    res.cookies.set(ADMIN_REFRESH_COOKIE, '', { path: '/', maxAge: 0 });
    return res;
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)'
  ]
};
