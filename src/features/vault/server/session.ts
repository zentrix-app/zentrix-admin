import { AdminRole } from '@/features/team/api/types';
import { normalizeRole } from '@/features/team/utils/access';
import { AUTH_BACKEND_BASE } from '@/lib/auth/backend';
import { SIM_ACCESS_TOKEN, SIM_LOGIN_ENABLED } from '@/lib/auth/constants';
import { isEnded } from '@/lib/auth/ended-sessions';
import { isUsableAccessToken } from '@/lib/auth/jwt';

const PROBE_TIMEOUT_MS = 5_000;

// The vault route never reaches the backend otherwise, so the cookie alone proves nothing.
// backend-go verifies the signature and reads the current role; undefined means no live session.
export async function adminRoleOf(token: string | undefined): Promise<AdminRole | undefined> {
  if (!token) return undefined;
  if (SIM_LOGIN_ENABLED && token === SIM_ACCESS_TOKEN) return AdminRole.SUPER_ADMIN;
  if (!isUsableAccessToken(token) || isEnded(token)) return undefined;
  try {
    const res = await fetch(`${AUTH_BACKEND_BASE}/admin/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS)
    });
    if (!res.ok) return undefined;
    const json: { data?: { role?: string } } = await res.json();
    return normalizeRole(json.data?.role ?? '');
  } catch {
    return undefined;
  }
}
