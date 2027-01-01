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

// What a payment adds beyond the debt; undefined when it adds nothing
export function paymentExcess(amount: string, outstandingUsd: string): string | undefined {
  const limit = centsToCover(outstandingUsd);
  return exceeds(amount, limit) ? subtractDecimal(amount, limit) : undefined;
}

export const isPositive = (amount: string): boolean => micro(amount) > ZERO_MICRO;

// Nothing is left to pay after a clawback or a credit; an unreadable amount never releases
export const canRelease = (s: SettlementDto): boolean => {
  const outstanding = toMicro(s.outstandingUsd);
  return s.status === SettlementStatus.OPEN && outstanding !== null && outstanding <= ZERO_MICRO;
};

// Paid beyond the amount owed; below a cent it is only the rounding of a payment
export function surplusOf(s: SettlementDto): string | undefined {
  const surplus = micro(s.paidUsd) + micro(s.carriedUsd) - micro(s.expectedUsd);
  return surplus >= CENT_MICRO ? fromMicro(surplus) : undefined;
}

export const canDelete = (s: SettlementDto): boolean =>
  s.status === SettlementStatus.OPEN && s.payments.length === 0;

// What the vault lacks to pay every member right after the release; undefined when it has enough or a figure is unknown
export function vaultShortfall(
  solvency: SolvencyDto | undefined,
  release: SettlementDto['release']
): string | undefined {
  if (solvency?.vaultUsdt === undefined || !release) return undefined;
  const [vault, payable, moved] = [solvency.vaultUsdt, solvency.payableUsd, release.amountUsd].map(
    toMicro
  );
  if (vault === null || payable === null || moved === null) return undefined;
  const missing = payable + moved - vault;
  return missing > ZERO_MICRO ? fromMicro(missing) : undefined;
}
