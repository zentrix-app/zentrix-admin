import type { TenantDto } from '@/features/tenants/api/types';
import { WithdrawalSource, WithdrawalStatus } from '@/features/wallet/api/types';
import { PayoutStatus } from '@/features/payout/api/types';
import { formatDecimal } from '@/lib/decimal';
import { initialsOf, num, toneOf } from '@/lib/identity';
import type { AdminWithdrawalRaw } from '@/lib/services/admin.types';
import { isSendRefused, PAYOUT_ASSET, STATUS_CHAIN_STATE, STATUS_TAB } from '../constants';
import { withdrawalCode } from '../lib/format';
import { ChainState, UserTier, type WithdrawalTenantView, type WithdrawalView } from '../types';

const TIERS = new Set<string>(Object.values(UserTier));

// Lookup by tenant code
export function indexTenants(tenants: TenantDto[]): Map<string, TenantDto> {
  return new Map(tenants.map((t) => [t.code, t] as const));
}

function resolveTenant(code: string, tenants: Map<string, TenantDto>): WithdrawalTenantView {
  const tenant = tenants.get(code);
  if (tenant) {
    return { code, name: tenant.name, initial: tenant.initial, tone: tenant.markTone };
  }
  return { code, name: code, initial: code.charAt(0).toUpperCase() };
}

// The withdrawal itself stays PENDING while its payout waits in the queue, and BROADCAST when the node refused it
function chainStateOf(raw: AdminWithdrawalRaw, status: WithdrawalStatus): ChainState {
  if (status === WithdrawalStatus.PENDING && raw.payout?.status === PayoutStatus.QUEUED) {
    return ChainState.QUEUED;
  }
  if (status === WithdrawalStatus.BROADCAST && isSendRefused(raw.payout?.send_error)) {
    return ChainState.REFUSED;
  }
  return STATUS_CHAIN_STATE[status] ?? STATUS_CHAIN_STATE[WithdrawalStatus.BROADCAST];
}

const toDate = (value?: string | null) => (value ? new Date(value) : undefined);

export function toWithdrawalView(
  raw: AdminWithdrawalRaw,
  tenants: Map<string, TenantDto>
): WithdrawalView {
  const status = raw.status as WithdrawalStatus;
  // Unknown statuses from the backend are treated as running rather than dropped
  const tab = STATUS_TAB[status] ?? STATUS_TAB[WithdrawalStatus.BROADCAST];
  const txHash = raw.tx_hash ?? raw.payout?.tx_hash ?? undefined;
  return {
    id: raw.id,
    code: withdrawalCode(raw.id),
    status,
    tab,
    source: raw.source === WithdrawalSource.AUTO ? WithdrawalSource.AUTO : WithdrawalSource.MANUAL,
    tenantId: raw.tenant_id,
    tenant: resolveTenant(raw.tenant_code, tenants),
    user: {
      id: raw.tenant_user_id,
      name: raw.user_name,
      email: raw.user_email,
      initials: initialsOf(raw.user_name),
      tone: toneOf(raw.tenant_user_id),
      tier: TIERS.has(raw.role) ? (raw.role as UserTier) : undefined
    },
    amount: num(raw.amount),
    amountText: formatDecimal(raw.amount),
    fee: num(raw.fee),
    netAmountText: formatDecimal(raw.receive_amount),
    currency: PAYOUT_ASSET,
    network: raw.network,
    address: raw.wallet_address,
    txHash: txHash || undefined,
    createdAt: new Date(raw.requested_at),
    broadcastAt: toDate(raw.broadcast_at ?? raw.payout?.broadcast_at),
    settledAt: toDate(raw.completed_at),
    approvedAt: toDate(raw.approved_at),
    chain: {
      state: chainStateOf(raw, status),
      payoutStatus: raw.payout?.status,
      block: raw.confirmed_block ?? raw.payout?.confirmed_block ?? undefined,
      failureReason: raw.failure_reason ?? raw.payout?.failure_reason ?? undefined,
      checkedAt: toDate(raw.payout?.updated_at),
      queueReason: raw.payout?.queue_reason ?? undefined,
      nextAttemptAt: toDate(raw.payout?.next_attempt_at),
      chainId: raw.payout?.chain_id ?? undefined,
      sendError: raw.payout?.send_error ?? undefined
    },
    // Admin confirm/refund is only accepted by wallet-svc for NEEDS_REVIEW
    settleable: status === WithdrawalStatus.NEEDS_REVIEW,
    approvable: status === WithdrawalStatus.PENDING_APPROVAL
  };
}
