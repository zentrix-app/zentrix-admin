import { fromMicro, subtractDecimal, toMicro, ZERO_MICRO } from '@/lib/decimal';
import { SettlementStatus, type SettlementDto, type SolvencyDto } from '../api/types';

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

// Text that is not a readable amount counts as one, so it is shown rather than hidden
export const isNonZero = (amount: string): boolean => toMicro(amount) !== ZERO_MICRO;

// What the vault lacks to pay every member at once; undefined when it covers them or could not be read
export const vaultShortage = (s: SolvencyDto): string | undefined =>
  s.covered || s.vaultUsdt === undefined ? undefined : subtractDecimal(s.payableUsd, s.vaultUsdt);

// Nothing is left to pay after a clawback or a credit; an unreadable amount never releases
export const canRelease = (s: SettlementDto): boolean => {
  const outstanding = toMicro(s.outstandingUsd);
  return s.status === SettlementStatus.OPEN && outstanding !== null && outstanding <= ZERO_MICRO;
};

export const canDelete = (s: SettlementDto): boolean =>
  s.status === SettlementStatus.OPEN && s.payments.length === 0;
