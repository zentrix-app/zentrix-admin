import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_ACCESS_COOKIE, ADMIN_REFRESH_COOKIE } from '@/lib/auth/constants';
import { isEnded } from '@/lib/auth/ended-sessions';
import { isUsableAccessToken } from '@/lib/auth/jwt';
import { refreshSession, RefreshStatus } from '@/lib/auth/refresh';
import { checkSession, isSimToken, SessionState } from '@/lib/auth/session-check';
import { clearSessionCookies, setSessionCookies } from '@/lib/auth/session-cookies';

// Only a session the backend confirms leaves the login page, so the two never redirect in a loop
async function loginPage(req: NextRequest, access?: string, refresh?: string) {
  if (!access && !refresh) return NextResponse.next();
  const { state, tokens } = await checkSession(access, refresh, req.headers);
  const res =
    state === SessionState.LIVE
      ? NextResponse.redirect(new URL('/', req.url))
      : NextResponse.next();
  if (state === SessionState.DEAD) clearSessionCookies(res);
  else if (tokens) setSessionCookies(res, tokens);
  return res;
}

/**
 * Route protection and proxy logic for Next.js 16.
 * Note: AGENTS.md Rule 9 mandates using `src/proxy.ts` instead of `middleware.ts`.
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Static assets and internal next requests
  if (pathname.startsWith('/_next') || pathname.includes('.')) {
    return NextResponse.next();
  }

  const adminAccessToken = req.cookies.get(ADMIN_ACCESS_COOKIE)?.value;
  const adminRefreshToken = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value;

  if (pathname === '/login') return loginPage(req, adminAccessToken, adminRefreshToken);

  // Every other route needs a non-expired JWT (or the dev-only simulation token)
  const usable = isUsableAccessToken(adminAccessToken) || isSimToken(adminAccessToken);
  if (adminAccessToken && usable && !isEnded(adminAccessToken)) return NextResponse.next();

  if (adminRefreshToken) {
    const result = await refreshSession(adminRefreshToken, req.headers);
    if (result.status === RefreshStatus.OK) {
      const res = NextResponse.next();
      setSessionCookies(res, result.tokens);
      return res;
    }
  }
  // Cookies stay: another request may just have renewed them, and the login page clears dead ones
  return NextResponse.redirect(new URL('/login', req.url));
}

export default proxy;

export const config = {
  // API routes check the session themselves, and Next cuts any body that passes the proxy at 10 MB
  matcher: [
    '/((?!_next|api/|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)'
  ]
};
