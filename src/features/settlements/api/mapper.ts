import { enumLookup } from '@/lib/enum-lookup';
import { toRoleShares } from '@/lib/role-shares';
import type {
  DepositRaw,
  ReceivableRaw,
  SettlementAutomationRaw,
  SettlementRaw,
  SolvencyRaw,
  TenantAutomationRaw
} from '@/lib/services/finance.types';
import { lastUtcDay } from '@/lib/utc-day';
import {
  DepositStatus,
  SettlementMode,
  SettlementSource,
  SettlementStatus,
  type DepositDto,
  type ReceivableDto,
  type SettlementAutomationDto,
  type SettlementDto,
  type SolvencyDto,
  type TenantAutomationDto
} from './types';

const SOURCES = enumLookup(SettlementSource);
const MODES = enumLookup(SettlementMode);
const DEPOSIT_STATUSES = enumLookup(DepositStatus);

export const toSettlement = (raw: SettlementRaw): SettlementDto => ({
  id: raw.id,
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  lastDay: lastUtcDay(raw.cutoff),
  cutoff: raw.cutoff,
  source: SOURCES.get(raw.source ?? '') ?? SettlementSource.MANUAL,
  status:
    raw.status === SettlementStatus.RELEASED ? SettlementStatus.RELEASED : SettlementStatus.OPEN,
  expectedUsd: raw.expected_usd,
  platformFeeUsd: raw.platform_fee_usd,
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
    paidAt: p.paid_at,
    // Explorers want the hash in lower case, 0x included
    txHash: p.deposit_id ? p.reference.toLowerCase() : undefined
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

const toTenantAutomation = (raw: TenantAutomationRaw): TenantAutomationDto => ({
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  mode: MODES.get(raw.mode) ?? SettlementMode.MANUAL,
  blockedDate: raw.blocked_date ?? undefined,
  waitingUsd: raw.waiting_usd,
  wallets: (raw.wallets ?? []).map(({ id, address, label }) => ({ id, address, label }))
});

export const toAutomation = (raw: SettlementAutomationRaw): SettlementAutomationDto => ({
  treasury: raw.treasury
    ? {
        address: raw.treasury.address,
        chainId: raw.treasury.chain_id,
        checkedAt: raw.treasury.checked_at ?? undefined
      }
    : undefined,
  byTenant: new Map((raw.tenants ?? []).map((t) => [t.tenant_id, toTenantAutomation(t)]))
});

export const toDeposit = (raw: DepositRaw): DepositDto => ({
  id: raw.id,
  tenantCode: raw.tenant_code ?? undefined,
  chainId: raw.chain_id,
  txHash: raw.tx_hash,
  fromAddress: raw.from_address,
  amountUsd: raw.amount_usd,
  remainingUsd: raw.remaining_usd,
  receivedAt: raw.received_at,
  // A status this version does not know offers no action
  status: DEPOSIT_STATUSES.get(raw.status) ?? DepositStatus.USED,
  ignoreReason: raw.ignore_reason
});
