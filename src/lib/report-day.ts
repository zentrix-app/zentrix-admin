// Operators read every day in Vietnam time, matching backend-go's report time zone
export const REPORT_TIME_ZONE = 'Asia/Ho_Chi_Minh';

const formatters = new Map<string, Intl.DateTimeFormat>();

// Calendar day (YYYY-MM-DD) of an instant in the report time zone
export function reportDay(at: string | Date, timeZone: string = REPORT_TIME_ZONE): string {
  let format = formatters.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat('en-CA', { timeZone });
    formatters.set(timeZone, format);
  }
  return format.format(typeof at === 'string' ? new Date(at) : at);
}

const DAY_MS = 86_400_000;

// Report day `days` before today; exact because Vietnam has no daylight saving
export const reportDaysAgo = (days: number, now: Date = new Date()): string =>
  reportDay(new Date(now.getTime() - days * DAY_MS));

// Calendar day after a given one (YYYY-MM-DD), e.g. to turn an included last day into an exclusive end
export const nextDay = (day: string): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10);

const REPORT_UTC_OFFSET = '+07:00';

// Instant a report day (YYYY-MM-DD) starts, or a given wall time on it
export const reportInstant = (day: string, time = '00:00:00'): string =>
  `${day}T${time}${REPORT_UTC_OFFSET}`;

export const reportMonth = (at: string | Date = new Date()): string => reportDay(at).slice(0, 7);

// YYYY-MM shifted by whole months
export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}

// Instant, in ms, the month ends (exclusive) in the report time zone
export const monthEndMs = (month: string): number =>
  Date.parse(reportInstant(`${shiftMonth(month, 1)}-01`));

// dd/MM/yyyy in the report time zone; a bare day is printed as is
export function formatReportDay(at: string): string {
  const day = at.length === 10 ? at : reportDay(at);
  return day.split('-').toReversed().join('/');
}

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: REPORT_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit'
});

// dd/MM/yyyy HH:mm in the report time zone
export const formatReportTime = (iso: string): string =>
  `${formatReportDay(iso)} ${clock.format(new Date(iso))}`;

// Last day covered by an exclusive end instant
export const formatLastDay = (exclusiveEnd: string): string =>
  formatReportDay(new Date(Date.parse(exclusiveEnd) - 1).toISOString());

// 2026-11 -> "T11/2026"
export function monthLabel(month: string, withYear = true): string {
  const [y, m] = month.split('-');
  return withYear ? `T${Number(m)}/${y}` : `T${Number(m)}`;
}
