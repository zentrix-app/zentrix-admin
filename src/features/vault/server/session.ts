import { SIM_ACCESS_TOKEN, SIM_LOGIN_ENABLED } from '@/lib/auth/constants';
import { isEnded } from '@/lib/auth/ended-sessions';
import { isUsableAccessToken } from '@/lib/auth/jwt';
import { SERVICE_CONFIGS } from '@/lib/gateway/constants';

// Cheapest admin-guarded backend read; backend-go verifies the signature and the admin role
const PROBE_PATH = '/activity?minutes=1';
const PROBE_TIMEOUT_MS = 5_000;

// The vault route never reaches the backend otherwise, so the cookie alone proves nothing
export async function isAdminSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  if (SIM_LOGIN_ENABLED && token === SIM_ACCESS_TOKEN) return true;
  if (!isUsableAccessToken(token) || isEnded(token)) return false;
  const { baseUrl, prefix } = SERVICE_CONFIGS.ADMIN;
  try {
    const res = await fetch(`${baseUrl}${prefix}${PROBE_PATH}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS)
    });
    return res.ok;
  } catch {
    return false;
  }
}
