import { clientHeaders } from '@/lib/gateway/client-headers';
import { AUTH_BACKEND_BASE } from './backend';
import { isEnded, markEnded, tokenKey } from './ended-sessions';

// Long enough for the requests of one page load, which all carry the same old token
const RESULT_TTL_MS = 10_000;
const REFRESH_TIMEOUT_MS = 10_000;
const REVOKE_TIMEOUT_MS = 3_000;
// How long a logout waits for its own renewal; a later result is still revoked and withheld
const LOGOUT_WAIT_MS = 2_000;

export interface TokenPair {
  access_token: string;
  refresh_token: string;
}

export enum RefreshStatus {
  OK = 'OK',
  // The backend refused the token
  REJECTED = 'REJECTED',
  // No usable answer, so the token may still be good
  UNAVAILABLE = 'UNAVAILABLE'
}

export type RefreshResult =
  | { status: RefreshStatus.OK; tokens: TokenPair }
  | { status: RefreshStatus.REJECTED | RefreshStatus.UNAVAILABLE };

interface Renewal {
  // Refresh token that was exchanged
  from: string;
  result: Promise<RefreshResult>;
  tokens?: TokenPair;
}

const REFUSED = new Set([401, 403]);

// proxy.ts and the route handlers are separate bundles, so the maps live on the process
const STORE_KEY = Symbol.for('zentrix.admin.renewals');
const store = globalThis as {
  [STORE_KEY]?: { byOld: Map<string, Renewal>; byNew: Map<string, Renewal> };
};
// The same renewals, found by the hash of the old or of the new refresh token
const { byOld, byNew } = (store[STORE_KEY] ??= { byOld: new Map(), byNew: new Map() });

const postToken = (path: string, token: string, headers: Record<string, string>, limit: number) =>
  fetch(`${AUTH_BACKEND_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ refresh_token: token }),
    signal: AbortSignal.timeout(limit)
  });

async function requestRefresh(
  token: string,
  headers: Record<string, string>
): Promise<RefreshResult> {
  try {
    const res = await postToken('/token/refresh', token, headers, REFRESH_TIMEOUT_MS);
    if (REFUSED.has(res.status)) return { status: RefreshStatus.REJECTED };
    const data = (await res.json().catch(() => null))?.data;
    if (!res.ok || !data?.access_token || !data?.refresh_token) {
      return { status: RefreshStatus.UNAVAILABLE };
    }
    const { access_token, refresh_token } = data;
    return { status: RefreshStatus.OK, tokens: { access_token, refresh_token } };
  } catch {
    return { status: RefreshStatus.UNAVAILABLE };
  }
}

async function revoke(token: string, headers: Record<string, string>): Promise<void> {
  const res = await postToken('/logout', token, headers, REVOKE_TIMEOUT_MS).catch(() => null);
  if (!res?.ok) console.error(`Session revocation failed (${res?.status ?? 'no answer'})`);
}

function forget(renewal: Renewal) {
  byOld.delete(tokenKey(renewal.from));
  if (renewal.tokens) byNew.delete(tokenKey(renewal.tokens.refresh_token));
}

async function settle(renewal: Renewal, headers: Record<string, string>): Promise<RefreshResult> {
  const result = await requestRefresh(renewal.from, headers);
  if (result.status !== RefreshStatus.OK) {
    forget(renewal);
    return result;
  }
  const { tokens } = result;
  // Logged out while the backend was answering: nobody may receive these tokens
  if (isEnded(renewal.from)) {
    forget(renewal);
    markEnded(tokens.refresh_token, tokens.access_token);
    await revoke(tokens.refresh_token, headers);
    return { status: RefreshStatus.REJECTED };
  }
  renewal.tokens = tokens;
  byNew.set(tokenKey(tokens.refresh_token), renewal);
  setTimeout(() => forget(renewal), RESULT_TTL_MS).unref();
  return result;
}

// Refresh tokens work once, so parallel requests share one call and briefly its new tokens
export function refreshSession(token: string, incoming: Headers): Promise<RefreshResult> {
  if (isEnded(token)) return Promise.resolve({ status: RefreshStatus.REJECTED });
  const key = tokenKey(token);
  const known = byOld.get(key);
  if (known) return known.result;
  const renewal = { from: token } as Renewal;
  byOld.set(key, renewal);
  renewal.result = settle(renewal, clientHeaders(incoming));
  return renewal.result;
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms).unref());

// Ends the caller's session: every token renewed from or into this one is refused from now on
export async function endSession(token: string, incoming: Headers): Promise<void> {
  const headers = clientHeaders(incoming);
  const live = [token];
  markEnded(token);

  // A slow response may still carry this pair to the browser
  for (let past = byNew.get(tokenKey(token)); past; past = byNew.get(tokenKey(past.from))) {
    markEnded(past.from, ...(past.tokens ? [past.tokens.access_token] : []));
    forget(past);
  }

  let next = byOld.get(tokenKey(token));
  while (next) {
    // Still running: settle() sees the ended token, then revokes and withholds the new pair
    if (!next.tokens) {
      await Promise.race([next.result, pause(LOGOUT_WAIT_MS)]);
      break;
    }
    const { access_token, refresh_token } = next.tokens;
    markEnded(refresh_token, access_token);
    live.push(refresh_token);
    forget(next);
    next = byOld.get(tokenKey(refresh_token));
  }
  await Promise.all(live.map((item) => revoke(item, headers)));
}
