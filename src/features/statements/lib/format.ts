import { PULL_HOUR_UTC, VN_TIME_ZONE } from '../constants';

const vnDayMonth = new Intl.DateTimeFormat('en-GB', {
  timeZone: VN_TIME_ZONE,
  day: '2-digit',
  month: '2-digit'
});
const vnTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: VN_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
});

// 2026-11-07 → 07/11/2026
export function formatStatementDate(date: string): string {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

// 2026-11-07 → 07/11
export function formatShortDate(date: string): string {
  return formatStatementDate(date).slice(0, 5);
}

// ISO timestamp → "08/11 09:00" in Vietnam time
export function formatVnDayTime(iso: string): string {
  const date = new Date(iso);
  return `${vnDayMonth.format(date)} ${vnTime.format(date)}`;
}

// Next scheduled pull at 02:00 UTC
export function nextPullAt(now: Date): Date {
  const next = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), PULL_HOUR_UTC)
  );
  if (next <= now) next.setUTCDate(next.getUTCDate() + 1);
  return next;
}

export function formatNextPull(now: Date): string {
  const next = nextPullAt(now);
  return `${vnDayMonth.format(next)} · ${vnTime.format(next)}`;
}
