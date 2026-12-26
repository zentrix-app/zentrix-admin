import { toast } from 'sonner';
import { ApiError } from '@/lib/services/base.service';
import {
  CODE_FAILURE,
  CODE_REASON,
  settleCodeOf,
  SettleFailure,
  vaultAnswerOf,
  type SettleCode
} from './settle-codes';

export { SettleFailure } from './settle-codes';

// Statuses that refuse even when the reason is unknown
const REFUSED_STATUSES = new Set([409, 422]);
// Without a known reason a 403 is a missing right and a 503 an outage, both plain failures
const REFUSAL_STATUSES = new Set([403, 503, ...REFUSED_STATUSES]);

export function classifySettleError(err: unknown): SettleFailure {
  if (!(err instanceof ApiError) || !REFUSAL_STATUSES.has(err.statusCode)) {
    return SettleFailure.OTHER;
  }
  const code = settleCodeOf(err.code, err.message);
  if (code) return CODE_FAILURE[code] ?? SettleFailure.REFUSED;
  return REFUSED_STATUSES.has(err.statusCode) ? SettleFailure.REFUSED : SettleFailure.OTHER;
}

// Vietnamese text for a known backend reason; anything else is shown as it came
export function settleReason(message: string, code?: string): string {
  const known = settleCodeOf(code, message);
  if (!known) return message.replace(/^(confirmation|refund) refused: /, '');
  return [CODE_REASON[known], vaultAnswerOf(message)].filter(Boolean).join('; ');
}

export interface SettleProblem {
  failure: Exclude<SettleFailure, SettleFailure.STALE | SettleFailure.OTHER>;
  reason: string;
  code?: SettleCode;
}

const PROVEN = new Set<SettleFailure>([SettleFailure.PAID, SettleFailure.UNPAID]);
export const isProven = (problem: SettleProblem): boolean => PROVEN.has(problem.failure);

// The backend refuses an override for a proven result and while waiting can still settle it
export const canOverrideCheck = (problem: SettleProblem): boolean =>
  !isProven(problem) && problem.failure !== SettleFailure.PENDING;

// Returns what the open dialog must explain; the rest is reported here
export function handleSettleError(
  err: unknown,
  code: string,
  fallback: string,
  onStale: () => void
): SettleProblem | null {
  const failure = classifySettleError(err);
  const message = err instanceof Error ? err.message : fallback;
  if (failure === SettleFailure.STALE) {
    toast.info(`${code} đã được xử lý trước đó`, { description: 'Đang hiện trạng thái mới nhất.' });
    onStale();
    return null;
  }
  if (failure === SettleFailure.OTHER) {
    toast.error(message);
    return null;
  }
  const sent = err instanceof ApiError ? err.code : undefined;
  return { failure, reason: settleReason(message, sent), code: settleCodeOf(sent, message) };
}
