import { WalletAccountStatus } from '@/features/wallet/api/types';
import { subtractDecimal } from '@/lib/decimal';
import { initialsOf, num, realEmail, toneOf } from '@/lib/identity';
import { reportDay } from '@/lib/report-day';
import type { AdminMemberRaw, AdminUnownedAccountRaw } from '@/lib/services/admin.types';
import {
  type MemberCommissionDto,
  type MemberDto,
  MemberLevel,
  MemberStatus,
  type UnownedMtAccountDto
} from './types';

const LEVELS = new Set<string>(Object.values(MemberLevel));

// An unknown role is shown as the lowest level rather than dropped
const levelOf = (role: string): MemberLevel =>
  LEVELS.has(role) ? (role as MemberLevel) : MemberLevel.F2;

const isUnlinked = (raw: AdminMemberRaw): boolean =>
  raw.role === MemberLevel.F2 && !raw.parent_tenant_user_id;

function statusOf(raw: AdminMemberRaw): MemberStatus {
  if (raw.status === MemberStatus.SUSPENDED) return MemberStatus.SUSPENDED;
  if (isUnlinked(raw)) return MemberStatus.UNLINKED;
  if (num(raw.available_balance) < 0) return MemberStatus.NEGATIVE_BALANCE;
  return MemberStatus.ACTIVE;
}

const commissionOf = (raw: AdminMemberRaw): MemberCommissionDto => {
  const recalled = raw.commission_recalled_usd;
  return {
    net: raw.commission_usd,
    recalled,
    gross: recalled && subtractDecimal(raw.commission_usd, `-${recalled}`)
  };
};

// f0Ids: the F0 members of the same list, since a row carries only its parent's id and name
export const toMember = (
  raw: AdminMemberRaw,
  f0Ids: ReadonlySet<string> = new Set()
): MemberDto => ({
  id: raw.tenant_user_id,
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  name: raw.name,
  initials: initialsOf(raw.name),
  avatarTone: toneOf(raw.tenant_user_id),
  level: levelOf(raw.role),
  unlinked: isUnlinked(raw),
  underF0:
    raw.role === MemberLevel.F2 &&
    !!raw.parent_tenant_user_id &&
    f0Ids.has(raw.parent_tenant_user_id),
  uplineName: raw.parent_name ?? undefined,
  email: realEmail(raw.email),
  clientId: raw.client_id || undefined,
  signedIn: raw.signed_in !== false,
  mtAccounts: raw.accounts,
  monthLots: num(raw.month_lots),
  totalLots: num(raw.lots),
  trades: raw.trades,
  commission: commissionOf(raw),
  availableBalance: num(raw.available_balance),
  pendingBalance: num(raw.pending_balance),
  heldBalance: num(raw.held_balance),
  totalWithdrawn: num(raw.total_withdrawn),
  lastTradeAt: raw.last_trade_at ? reportDay(raw.last_trade_at) : undefined,
  joinedAt: reportDay(raw.linked_at ?? raw.created_at),
  status: statusOf(raw),
  statusReason: raw.status_reason || undefined,
  walletFrozen: raw.wallet_status === WalletAccountStatus.FROZEN,
  frozenReason: raw.frozen_reason ?? undefined
});

export const toUnownedAccount = (raw: AdminUnownedAccountRaw): UnownedMtAccountDto => ({
  account: raw.account_number,
  tenantCode: raw.tenant_code,
  platform: [raw.platform, raw.account_type, raw.currency].filter(Boolean).join(' · '),
  lastTradeAt: raw.last_trade_at ? reportDay(raw.last_trade_at) : undefined,
  monthLots: num(raw.month_lots),
  trades: raw.trades,
  rebateUsd: num(raw.rebate_usd)
});
