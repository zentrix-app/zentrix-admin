import { NextResponse, type NextRequest } from 'next/server';
import { SERVICE_CONFIGS } from '@/lib/gateway/constants';

export const ADMIN_ACCESS_TOKEN_COOKIE = 'zentrix_admin_access_token';
export const ADMIN_REFRESH_TOKEN_COOKIE = 'zentrix_admin_refresh_token';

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

  const adminAccessToken = req.cookies.get(ADMIN_ACCESS_TOKEN_COOKIE)?.value;
  const adminRefreshToken = req.cookies.get(ADMIN_REFRESH_TOKEN_COOKIE)?.value;

  if (pathname === '/login') {
    if (adminAccessToken || adminRefreshToken) {
      return NextResponse.redirect(new URL('/', req.url));
    }
    return NextResponse.next();
  }

  // Protect all other routes
  if (!adminAccessToken) {
    if (adminRefreshToken) {
      try {
        const authBase =
          (SERVICE_CONFIGS.AUTH.baseUrl || 'http://localhost:8080') +
          (SERVICE_CONFIGS.AUTH.prefix || '/api/v1/auth');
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
            const base = {
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'lax' as const,
              path: '/'
            };
            res.cookies.set(ADMIN_ACCESS_TOKEN_COOKIE, newTokens.access_token, {
              ...base,
              maxAge: 3600
            });
            res.cookies.set(ADMIN_REFRESH_TOKEN_COOKIE, newTokens.refresh_token, {
              ...base,
              maxAge: 30 * 24 * 60 * 60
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
    res.cookies.set(ADMIN_ACCESS_TOKEN_COOKIE, '', { path: '/', maxAge: 0 });
    res.cookies.set(ADMIN_REFRESH_TOKEN_COOKIE, '', { path: '/', maxAge: 0 });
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
