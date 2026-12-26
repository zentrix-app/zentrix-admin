const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

// "vừa xong", "5 phút trước", "3 giờ trước", "2 ngày trước"
export function timeAgo(iso: string, now: number = Date.now()): string {
  const diff = Math.max(0, now - Date.parse(iso));
  if (diff < MINUTE_MS) return 'vừa xong';
  if (diff < HOUR_MS) return `${Math.floor(diff / MINUTE_MS)} phút trước`;
  if (diff < DAY_MS) return `${Math.floor(diff / HOUR_MS)} giờ trước`;
  return `${Math.floor(diff / DAY_MS)} ngày trước`;
}

export const hoursSince = (iso: string, now: number = Date.now()): number =>
  (now - Date.parse(iso)) / HOUR_MS;
