import type { TenantDto } from '../api/types';
import { EMPTY_VALUE } from '../constants';

// ISO dates (YYYY-MM-DD) are formatted by splitting to avoid timezone shifts
export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

export function formatDayMonth(iso: string): string {
  const [, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}`;
}

export function shortAddress(address: string, head = 6, tail = 4): string {
  return address.length > head + tail
    ? `${address.slice(0, head)}…${address.slice(-tail)}`
    : address;
}

// First letter or digit, skipping brackets in placeholder names like "[Sàn C]"
export function markInitial(name: string): string {
  return (name.match(/[\p{L}\d]/u)?.[0] ?? '?').toUpperCase();
}

// A broker can have many F0s; the list only carries the first name
export function f0Names({ f0, f0Count }: Pick<TenantDto, 'f0' | 'f0Count'>): string {
  if (!f0) return EMPTY_VALUE;
  return f0Count > 1 ? `${f0.name} và ${f0Count - 1} F0 khác` : f0.name;
}
