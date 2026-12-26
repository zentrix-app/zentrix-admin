import { fromMicro, toMicro, ZERO_MICRO } from '@/lib/decimal';
import { SettlementStatus, type SettlementDto } from '../api/types';

const CENT_MICRO = BigInt(10_000);

const micro = (text: string): bigint => toMicro(text) ?? ZERO_MICRO;

// Smallest whole-cent amount that covers a debt; payments carry at most 2 decimals
export function centsToCover(amount: string): string {
  const value = micro(amount);
  if (value <= ZERO_MICRO) return '0';
  return fromMicro(((value + CENT_MICRO - BigInt(1)) / CENT_MICRO) * CENT_MICRO);
}

// Never true for text that is not a readable amount
export const exceeds = (amount: string, limit: string): boolean => {
  const [a, b] = [toMicro(amount), toMicro(limit)];
  return a !== null && b !== null && a > b;
};

export const isPositive = (amount: string): boolean => micro(amount) > ZERO_MICRO;

export const shortfall = (have: string, need: string): string =>
  fromMicro(micro(need) - micro(have));

// Nothing is left to pay after a clawback or a credit; an unreadable amount never releases
export const canRelease = (s: SettlementDto): boolean => {
  const outstanding = toMicro(s.outstandingUsd);
  return s.status === SettlementStatus.OPEN && outstanding !== null && outstanding <= ZERO_MICRO;
};

export const canDelete = (s: SettlementDto): boolean =>
  s.status === SettlementStatus.OPEN && s.payments.length === 0;
