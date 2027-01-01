import { LoginMethod } from '@/lib/services/team.types';
import { AUTH_BACKEND_BASE } from './backend';
import { SIM_LOGIN_ENABLED } from './constants';

const TIMEOUT_MS = 4000;

// How the backend signs admins in; undefined while it does not answer
export async function fetchLoginMethod(): Promise<LoginMethod | undefined> {
  try {
    const res = await fetch(`${AUTH_BACKEND_BASE}/admin/login/method`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    // A backend without this route only knows passwords
    if (res.status === 404) return LoginMethod.PASSWORD;
    const method = (await res.json())?.data?.method;
    return Object.values(LoginMethod).find((m) => m === method);
  } catch {
    // The offline simulation signs in with a password
    return SIM_LOGIN_ENABLED ? LoginMethod.PASSWORD : undefined;
  }
}
