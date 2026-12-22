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
