import { fromMicro, toMicro, ZERO_MICRO } from '@/lib/decimal';
import { ApiError } from '@/lib/services/base.service';

export enum AdjustDirection {
  CREDIT = 'CREDIT',
  DEBIT = 'DEBIT'
}

export interface AdjustmentPreview {
  before: bigint;
  change: bigint;
  after: bigint;
  // Signed decimal for the request body
  amount: string;
  // A debit may not push the available balance below zero
  overdraws: boolean;
}

// Null until the amount is a positive decimal with at most 6 places
export function previewAdjustment(
  available: string,
  direction: AdjustDirection,
  amountText: string
): AdjustmentPreview | null {
  const before = toMicro(available);
  const amount = toMicro(amountText);
  if (before === null || amount === null || amount <= ZERO_MICRO) return null;
  const change = direction === AdjustDirection.DEBIT ? -amount : amount;
  const after = before + change;
  return {
    before,
    change,
    after,
    amount: fromMicro(change),
    overdraws: change < ZERO_MICRO && after < ZERO_MICRO
  };
}

const CLIENT_ERROR_MIN = 400;
const SERVER_ERROR_MIN = 500;

// Only a 4xx proves the backend refused; anything else may have moved the money already
export const isOutcomeUnknown = (err: unknown): boolean =>
  !(
    err instanceof ApiError &&
    err.statusCode >= CLIENT_ERROR_MIN &&
    err.statusCode < SERVER_ERROR_MIN
  );
