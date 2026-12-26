import { fromMicro, toMicro, ZERO_MICRO } from '@/lib/decimal';
import {
  WalletAccountStatus,
  type LedgerEntryDto,
  type LedgerEntryRaw,
  type WalletAccountDto,
  type WalletAccountRaw
} from './types';

export const toWalletAccount = (raw: WalletAccountRaw): WalletAccountDto => ({
  id: raw.id,
  currency: raw.currency,
  available: raw.available_balance,
  pending: raw.pending_balance,
  held: raw.held_balance,
  withdrawn: raw.total_withdrawn,
  status:
    raw.status === WalletAccountStatus.FROZEN
      ? WalletAccountStatus.FROZEN
      : WalletAccountStatus.ACTIVE,
  frozenReason: raw.frozen_reason || undefined
});

const change = (before: string, after: string): string =>
  fromMicro((toMicro(after) ?? ZERO_MICRO) - (toMicro(before) ?? ZERO_MICRO));

export const toLedgerEntry = (raw: LedgerEntryRaw): LedgerEntryDto => ({
  id: raw.id,
  type: raw.type,
  availableChange: change(raw.available_before, raw.available_after),
  availableAfter: raw.available_after,
  pendingChange: change(raw.pending_before, raw.pending_after),
  pendingAfter: raw.pending_after,
  heldChange: change(raw.held_before, raw.held_after),
  heldAfter: raw.held_after,
  reference: raw.ref || raw.reference_id,
  reason: raw.reason,
  createdAt: raw.created_at
});
