const MS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const HASH_HEAD = 6;
const HASH_TAIL = 4;
const CODE_PREFIX = 'WD-';
const UUID_CODE_LENGTH = 8;

const pad = (n: number) => String(n).padStart(2, '0');

// 08/11 07:41
export function formatDayTime(date: Date): string {
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)} ${formatTime(date)}`;
}

// 07:41
export function formatTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function minutesBetween(from: Date, to: Date): number {
  return Math.max(0, Math.floor((to.getTime() - from.getTime()) / MS_PER_MINUTE));
}

// 2 giờ 31 phút / 8 phút
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  return hours > 0 ? `${hours} giờ ${rest} phút` : `${rest} phút`;
}

// 0x5e1a…9c0d
export function shortHash(value: string): string {
  if (value.length <= HASH_HEAD + HASH_TAIL) return value;
  return `${value.slice(0, HASH_HEAD)}…${value.slice(-HASH_TAIL)}`;
}

// Human code admins retype to confirm: wd-8812 → WD-8812, uuid → WD + last 8 hex (random in v4 and v7)
export function withdrawalCode(id: string): string {
  if (id.toUpperCase().startsWith(CODE_PREFIX)) return id.toUpperCase();
  return `${CODE_PREFIX}${id.replace(/-/g, '').slice(-UUID_CODE_LENGTH).toUpperCase()}`;
}

export function minutesAgo(minutes: number, now: Date): Date {
  return new Date(now.getTime() - minutes * MS_PER_MINUTE);
}
