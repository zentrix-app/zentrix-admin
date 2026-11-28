export const ADMIN_ACCESS_COOKIE = 'zentrix_admin_access_token';
export const ADMIN_REFRESH_COOKIE = 'zentrix_admin_refresh_token';
export const ADMIN_PROFILE_COOKIE = 'zentrix_admin_profile';

export const ACCESS_TOKEN_MAX_AGE_SECONDS = 60 * 60; // 1 hour
export const REFRESH_TOKEN_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

export const DEFAULT_AUTH_BACKEND_URL = 'http://localhost:8080';
export const DEFAULT_AUTH_PREFIX = '/api/v1/auth';

export const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/'
};

// Offline simulation login: development only, credentials come from env (never committed).
export const SIM_LOGIN_ENABLED =
  process.env.NODE_ENV !== 'production' && process.env.ADMIN_SIM_LOGIN === 'true';
export const SIM_ACCESS_TOKEN = 'sim-admin-jwt-token-access';
export const SIM_REFRESH_TOKEN = 'sim-admin-jwt-token-refresh';
