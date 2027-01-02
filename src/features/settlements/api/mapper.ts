import { toRoleShares } from '@/lib/role-shares';
import type { ReceivableRaw, SettlementRaw, SolvencyRaw } from '@/lib/services/finance.types';
import { lastUtcDay } from '@/lib/utc-day';
import {
  SettlementStatus,
  type ReceivableDto,
  type SettlementDto,
  type SolvencyDto
} from './types';

export const toSettlement = (raw: SettlementRaw): SettlementDto => ({
  id: raw.id,
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  lastDay: lastUtcDay(raw.cutoff),
  cutoff: raw.cutoff,
  status:
    raw.status === SettlementStatus.RELEASED ? SettlementStatus.RELEASED : SettlementStatus.OPEN,
  expectedUsd: raw.expected_usd,
  shares: toRoleShares(raw.shares),
  release:
    raw.release_usd === undefined
      ? undefined
      : {
          amountUsd: raw.release_usd,
          alreadyAvailableUsd: raw.already_available_usd ?? '0',
          recalledUsd: raw.recalled_released_usd ?? '0'
        },
  paidUsd: raw.paid_usd,
  carriedUsd: raw.carried_usd,
  outstandingUsd: raw.outstanding_usd,
  tradeCount: raw.trade_count,
  clawbackCount: raw.clawback_count,
  note: raw.note,
  createdAt: raw.created_at,
  releasedAt: raw.released_at ?? undefined,
  payments: (raw.payments ?? []).map((p) => ({
    id: p.id,
    amountUsd: p.amount_usd,
    reference: p.reference,
    note: p.note,
    paidAt: p.paid_at
  }))
});

export const toReceivable = (raw: ReceivableRaw): ReceivableDto => ({
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  unsettledUsd: raw.unsettled_usd,
  oldestUnsettledAt: raw.oldest_unsettled_close_time ?? undefined,
  outstandingUsd: raw.outstanding_usd,
  heldUsd: raw.held_usd,
  creditUsd: raw.credit_usd
});

export const toSolvency = (raw: SolvencyRaw): SolvencyDto => ({
  vaultUsdt: raw.vault_usdt ?? undefined,
  heldUsd: raw.held_usd,
  payableUsd: raw.payable_usd,
  owedByBrokersUsd: raw.outstanding_from_brokers_usd,
  covered: raw.covered
});
