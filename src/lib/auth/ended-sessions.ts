import { createHash } from 'node:crypto';
import { ACCESS_TOKEN_MAX_AGE_SECONDS } from './constants';

// Outlives every access token cookie, so a late response cannot bring a session back
const ENDED_TTL_MS = ACCESS_TOKEN_MAX_AGE_SECONDS * 1000;
const MAX_ENTRIES = 10_000;

// proxy.ts and the route handlers are separate bundles, so the map lives on the process
const STORE_KEY = Symbol.for('zentrix.admin.ended-tokens');
const store = globalThis as { [STORE_KEY]?: Map<string, number> };
// Token hash to the time it can be forgotten, oldest first
const ended = (store[STORE_KEY] ??= new Map());

export const tokenKey = (token: string) => createHash('sha256').update(token).digest('hex');

function dropOldest(now: number) {
  for (const [key, until] of ended) {
    if (until > now && ended.size < MAX_ENTRIES) return;
    ended.delete(key);
  }
}

// Remembers tokens of a logged-out session
export function markEnded(...tokens: string[]): void {
  const now = Date.now();
  for (const token of tokens) {
    const key = tokenKey(token);
    ended.delete(key);
    dropOldest(now);
    ended.set(key, now + ENDED_TTL_MS);
  }
}

export const isEnded = (token: string): boolean => (ended.get(tokenKey(token)) ?? 0) > Date.now();
