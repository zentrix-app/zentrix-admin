import type { TenantDto } from '@/features/tenants/api/types';
import { WithdrawalRecordDto, WithdrawalStatus } from '@/features/wallet/api/types';
import { PAYOUT_ASSET, STATUS_CHAIN_STATE, STATUS_TAB } from '../constants';
import { withdrawalCode } from '../lib/format';
import type { WithdrawalTenantView, WithdrawalUserSample, WithdrawalView } from '../types';
import { CHAIN_SAMPLES, USER_SAMPLES } from './mock';

const FALLBACK_AVATAR_TONE = 5;
const USER_ID_PREVIEW = 8;
const BROADCAST_STATUSES = new Set([WithdrawalStatus.BROADCAST, WithdrawalStatus.NEEDS_REVIEW]);
const SETTLED_STATUSES = new Set([WithdrawalStatus.CONFIRMED, WithdrawalStatus.FAILED]);

// Lookup by tenant UUID and by tenant code
export function indexTenants(tenants: TenantDto[]): Map<string, TenantDto> {
  return new Map(tenants.flatMap((t) => [[t.id, t] as const, [t.code, t] as const]));
}

function resolveTenant(tenantId: string, tenants: Map<string, TenantDto>): WithdrawalTenantView {
  const tenant = tenants.get(tenantId);
  if (tenant) {
    return { code: tenant.code, name: tenant.name, initial: tenant.initial, tone: tenant.markTone };
  }
  return { code: tenantId, name: tenantId, initial: tenantId.charAt(0).toUpperCase() };
}

function resolveUser(userId: string): WithdrawalUserSample {
  const sample = USER_SAMPLES[userId];
  if (sample) return sample;
  const preview = userId.slice(0, USER_ID_PREVIEW);
  return { name: preview, initials: preview.slice(0, 2).toUpperCase(), tone: FALLBACK_AVATAR_TONE };
}

const toDate = (value?: string) => (value ? new Date(value) : undefined);

export function toWithdrawalView(
  record: WithdrawalRecordDto,
  tenants: Map<string, TenantDto>
): WithdrawalView {
  // Unknown statuses from the backend are treated as running rather than dropped
  const tab = STATUS_TAB[record.status] ?? STATUS_TAB[WithdrawalStatus.BROADCAST];
  const lastChange = toDate(record.updatedAt);
  return {
    id: record.id,
    code: withdrawalCode(record.id),
    record,
    tab,
    tenant: resolveTenant(record.tenantId, tenants),
    user: resolveUser(record.userId),
    amount: record.amount,
    netAmount: record.netAmount,
    currency: record.currency || PAYOUT_ASSET,
    address: record.payoutAddress,
    txHash: record.txHash,
    createdAt: new Date(record.createdAt),
    broadcastAt: BROADCAST_STATUSES.has(record.status) && record.txHash ? lastChange : undefined,
    settledAt: SETTLED_STATUSES.has(record.status) ? lastChange : undefined,
    chain: CHAIN_SAMPLES[record.id] ?? {
      state: STATUS_CHAIN_STATE[record.status] ?? STATUS_CHAIN_STATE[WithdrawalStatus.BROADCAST]
    },
    settleable: record.status === WithdrawalStatus.NEEDS_REVIEW
  };
}
