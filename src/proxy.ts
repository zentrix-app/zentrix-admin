import { NextResponse, type NextRequest } from 'next/server';

/**
 * Route protection and proxy logic for Next.js 16.
 * Note: AGENTS.md Rule 9 mandates using `src/proxy.ts` instead of `middleware.ts`.
 */

export const AUTH_COOKIE_NAME = 'zentrix_auth_token';

const PUBLIC_ROUTES = new Set<string>(['/login', '/auth/login', '/auth/register']);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static assets and internal next paths
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const isPublicRoute = PUBLIC_ROUTES.has(pathname);

  // Example protection logic: redirect unauthenticated users to login if route is protected
  if (!token && !isPublicRoute && pathname !== '/') {
    // Can redirect to login when auth is ready
    // return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}
