// UTC-only ISO date helpers so server and client agree
const DAY_MS = 86_400_000;

const WEEKDAY_LABEL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

const toTime = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);

export function addDays(iso: string, days: number): string {
  return new Date(toTime(iso) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toTime(to) - toTime(from)) / DAY_MS);
}

export const weekdayOf = (iso: string): number => new Date(toTime(iso)).getUTCDay();

export const isWeekend = (iso: string): boolean => {
  const day = weekdayOf(iso);
  return day === 0 || day === 6;
};

// "31/10"
export const formatDayMonth = (iso: string): string => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

// "Thứ Năm 31/10"
export const formatWeekdayDate = (iso: string): string =>
  `${WEEKDAY_LABEL[weekdayOf(iso)]} ${formatDayMonth(iso)}`;

// "10/10 – 08/11"
export const formatSpan = (from: string, to: string): string =>
  `${formatDayMonth(from)} – ${formatDayMonth(to)}`;

export const monthStart = (iso: string): string => `${iso.slice(0, 8)}01`;
