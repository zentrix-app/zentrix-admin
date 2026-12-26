import type { NextResponse } from 'next/server';
import {
  ACCESS_TOKEN_MAX_AGE_SECONDS,
  ADMIN_ACCESS_COOKIE,
  ADMIN_PROFILE_COOKIE,
  ADMIN_REFRESH_COOKIE,
  BASE_COOKIE_OPTIONS,
  REFRESH_TOKEN_MAX_AGE_SECONDS
} from './constants';
import { isEnded } from './ended-sessions';
import type { TokenPair } from './refresh';

export function setSessionCookies(res: NextResponse, tokens: TokenPair) {
  // The admin logged out while this response was being prepared
  if (isEnded(tokens.refresh_token)) return;
  res.cookies.set(ADMIN_ACCESS_COOKIE, tokens.access_token, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: ACCESS_TOKEN_MAX_AGE_SECONDS
  });
  res.cookies.set(ADMIN_REFRESH_COOKIE, tokens.refresh_token, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS
  });
}

export function clearSessionCookies(res: NextResponse) {
  for (const name of [ADMIN_ACCESS_COOKIE, ADMIN_REFRESH_COOKIE, ADMIN_PROFILE_COOKIE]) {
    res.cookies.set(name, '', { ...BASE_COOKIE_OPTIONS, maxAge: 0 });
  }
}
