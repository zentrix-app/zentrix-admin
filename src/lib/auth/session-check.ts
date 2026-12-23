import { clientHeaders } from '@/lib/gateway/client-headers';
import { AUTH_BACKEND_BASE } from './backend';
import { SIM_ACCESS_TOKEN, SIM_LOGIN_ENABLED } from './constants';
import { isEnded } from './ended-sessions';
import { isUsableAccessToken } from './jwt';
import { refreshSession, RefreshStatus, type TokenPair } from './refresh';

const CHECK_TIMEOUT_MS = 5_000;
const ENDED = new Set([401, 403]);

export enum SessionState {
  LIVE = 'LIVE',
  DEAD = 'DEAD',
  // The backend did not answer, so nothing is known
  UNKNOWN = 'UNKNOWN'
}

export interface SessionCheck {
  state: SessionState;
  // Set when the session had to be renewed to find out
  tokens?: TokenPair;
}

export const isSimToken = (token?: string): boolean =>
  SIM_LOGIN_ENABLED && token === SIM_ACCESS_TOKEN;

// An unexpired token can belong to a revoked session, so the backend has the last word
async function askBackend(token: string, incoming: Headers): Promise<SessionState> {
  try {
    const res = await fetch(`${AUTH_BACKEND_BASE}/admin/me`, {
      headers: { Authorization: `Bearer ${token}`, ...clientHeaders(incoming) },
      cache: 'no-store',
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS)
    });
    if (res.ok) return SessionState.LIVE;
    return ENDED.has(res.status) ? SessionState.DEAD : SessionState.UNKNOWN;
  } catch {
    return SessionState.UNKNOWN;
  }
}

export async function checkSession(
  access: string | undefined,
  refresh: string | undefined,
  incoming: Headers
): Promise<SessionCheck> {
  if (isSimToken(access)) return { state: SessionState.LIVE };
  if (access && isUsableAccessToken(access) && !isEnded(access)) {
    const state = await askBackend(access, incoming);
    if (state !== SessionState.DEAD) return { state };
  }
  if (!refresh) return { state: SessionState.DEAD };

  const result = await refreshSession(refresh, incoming);
  if (result.status !== RefreshStatus.OK) {
    const refused = result.status === RefreshStatus.REJECTED;
    return { state: refused ? SessionState.DEAD : SessionState.UNKNOWN };
  }
  const { tokens } = result;
  // Pages only accept a usable token; anything else would bounce back here
  if (!isUsableAccessToken(tokens.access_token)) return { state: SessionState.DEAD };
  return { state: await askBackend(tokens.access_token, incoming), tokens };
}
