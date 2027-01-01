import { DATE_PARAM } from '@/features/reconciliation/constants';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { ApiError } from '@/lib/services/base.service';
import { isDay } from '@/lib/utc-day';

const MISMATCH_CODE = 'statement_mismatch';
const DAY_IN_TEXT_RE = /(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/g;

// The backend names the days only inside its message
export const daysInText = (text: string): string[] =>
  [...new Set(text.match(DAY_IN_TEXT_RE))].filter(isDay).toSorted();

// Days whose statement differs from the recorded trades; undefined when the release failed for another reason
export const mismatchDays = (err: unknown): string[] | undefined =>
  err instanceof ApiError && err.code === MISMATCH_CODE ? daysInText(err.message) : undefined;

export const reconciliationHref = (day: string): string =>
  `${ADMIN_ROUTES.reconciliation}?${new URLSearchParams({ [DATE_PARAM]: day })}`;
