import { HealthLevel } from '@/features/tenants/api/types';
import {
  HTTP_OK_MAX,
  HTTP_OK_MIN,
  MASK,
  SAMPLE_SECRET_BYTES,
  VISIBLE_KEY_CHARS,
  WEBHOOK_RATE_WARN
} from './constants';

// Client-side random sample value; never sent anywhere or logged
export function generateSampleSecret(prefix: string, bytes = SAMPLE_SECRET_BYTES): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return prefix + Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

// Visible prefix stored for a key, e.g. zx_live_9f3a
export function keyPrefix(secret: string, prefix: string): string {
  return secret.slice(0, prefix.length + VISIBLE_KEY_CHARS);
}

export function maskTail(prefix: string, tail: string): string {
  return `${prefix}${MASK}${tail}`;
}

// ISO timestamp -> "29/11 09:58" without timezone conversion
export function formatDateTime(iso: string): string {
  const [date, time = ''] = iso.split('T');
  const [, m, d] = date.split('-');
  return time ? `${d}/${m} ${time.slice(0, 5)}` : `${d}/${m}`;
}

export function formatRate(rate: number): string {
  return `${Number((rate * 100).toFixed(1))}%`;
}

export function rateLevel(rate: number | undefined): HealthLevel {
  if (rate === undefined) return HealthLevel.NONE;
  return rate >= WEBHOOK_RATE_WARN ? HealthLevel.OK : HealthLevel.DOWN;
}

export function isHttpOk(status: number): boolean {
  return status >= HTTP_OK_MIN && status <= HTTP_OK_MAX;
}

export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}
