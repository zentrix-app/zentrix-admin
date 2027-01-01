import { LoginMethod } from '@/lib/services/team.types';
import { AUTH_BACKEND_BASE } from './backend';
import { SIM_LOGIN_ENABLED } from './constants';

const TIMEOUT_MS = 4000;
// A backend without this public route answers 404, or 401 from the guard over its admin routes
const ROUTE_MISSING_STATUSES = new Set([401, 404]);

// How the backend signs admins in; undefined while it does not answer
export async function fetchLoginMethod(): Promise<LoginMethod | undefined> {
  try {
    const res = await fetch(`${AUTH_BACKEND_BASE}/admin/login/method`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    // Such a backend only knows passwords
    if (ROUTE_MISSING_STATUSES.has(res.status)) return LoginMethod.PASSWORD;
    const method = (await res.json())?.data?.method;
    return Object.values(LoginMethod).find((m) => m === method);
  } catch {
    // The offline simulation signs in with a password
    return SIM_LOGIN_ENABLED ? LoginMethod.PASSWORD : undefined;
  }
}
