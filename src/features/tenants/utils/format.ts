import { TENANT_DOMAIN_SUFFIX } from '../constants';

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

export function tenantDomain(code: string): string {
  return `${code}.${TENANT_DOMAIN_SUFFIX}`;
}

// First letter or digit, skipping brackets in placeholder names like "[Sàn C]"
export function markInitial(name: string): string {
  return (name.match(/[\p{L}\d]/u)?.[0] ?? '?').toUpperCase();
}
