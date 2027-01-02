import type {
  PlatformFeeRateRaw,
  PlatformFeesRaw,
  PlatformLedgerRaw,
  PlatformTransferRaw,
  PlatformWalletRaw
} from '@/lib/services/platform-fee.service';
import type {
  FeeRateDto,
  FeeRatesDto,
  PlatformLedgerDto,
  PlatformTransferDto,
  PlatformWalletDto
} from './types';

const toRate = (raw: PlatformFeeRateRaw): FeeRateDto => ({
  id: raw.id,
  symbol: raw.symbol,
  usdPerLot: raw.usd_per_lot,
  from: raw.effective_from,
  to: raw.effective_to ?? undefined,
  createdBy: raw.created_by ?? undefined
});

export function toFeeRates(raw: PlatformFeesRaw): FeeRatesDto {
  const rates = (raw.rates ?? []).map(toRate);
  return {
    current: new Map(rates.filter((r) => !r.to).map((r) => [r.symbol, r])),
    history: rates.filter((r) => r.to),
    traded: (raw.symbols ?? []).map((s) => ({
      symbol: s.symbol.toUpperCase(),
      lots: s.lots,
      rebateUsd: s.rebate_usd
    }))
  };
}

export const toPlatformWallet = (raw: PlatformWalletRaw): PlatformWalletDto => ({
  balanceUsd: raw.balance_usd,
  heldUsd: raw.held_usd,
  earnedUsd: raw.earned_usd,
  transferredUsd: raw.transferred_usd,
  brokers: (raw.tenants ?? []).map((t) => ({
    tenantId: t.tenant_id,
    tenantCode: t.tenant_code,
    tenantName: t.tenant_name,
    earnedUsd: t.earned_usd,
    heldUsd: t.held_usd
  }))
});

export const toPlatformLedger = (raw: PlatformLedgerRaw): PlatformLedgerDto => ({
  seq: raw.seq,
  type: raw.type,
  amountUsd: raw.amount_usd,
  balanceAfter: raw.balance_after,
  tenantCode: raw.tenant_code ?? undefined,
  settlementId: raw.settlement_id ?? undefined,
  ticket: raw.ticket ?? undefined,
  txHash: raw.tx_hash ?? undefined,
  createdAt: raw.created_at
});

export const toPlatformTransfer = (raw: PlatformTransferRaw): PlatformTransferDto => ({
  id: raw.id,
  amountUsd: raw.amount_usd,
  toAddress: raw.to_address,
  txHash: raw.tx_hash,
  note: raw.note,
  transferredAt: raw.transferred_at,
  recordedBy: raw.recorded_by ?? undefined,
  voidedAt: raw.voided_at ?? undefined,
  voidReason: raw.void_reason
});
