import { VN_TIME_ZONE } from '../constants';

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

// broker-svc pulls once a day from this UTC hour on
export function nextPullAt(now: Date, pullHourUtc: number): Date {
  const next = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), pullHourUtc)
  );
  if (next <= now) next.setUTCDate(next.getUTCDate() + 1);
  return next;
}

export function formatNextPull(now: Date, pullHourUtc: number): string {
  const next = nextPullAt(now, pullHourUtc);
  return `${vnDayMonth.format(next)} · ${vnTime.format(next)}`;
}

export function pullScheduleNote(now: Date, pullHourUtc: number): string {
  const utc = `${String(pullHourUtc).padStart(2, '0')}:00 UTC`;
  return `tự kéo sao kê ngày hôm trước lúc ${vnTime.format(nextPullAt(now, pullHourUtc))} giờ VN (${utc})`;
}
