import { initialsOf, num, toneOf } from '@/lib/identity';
import type { AdminMemberRaw, AdminUnownedAccountRaw } from '@/lib/services/admin.types';
import { MemberLevel, MemberStatus, type MemberDto, type UnownedMtAccountDto } from './types';

function statusOf(raw: AdminMemberRaw): MemberStatus {
  if (raw.role === MemberLevel.F2 && !raw.parent_tenant_user_id) return MemberStatus.UNLINKED;
  if (num(raw.available_balance) < 0) return MemberStatus.NEGATIVE_BALANCE;
  return MemberStatus.ACTIVE;
}

export const toMember = (raw: AdminMemberRaw): MemberDto => ({
  id: raw.tenant_user_id,
  tenantCode: raw.tenant_code,
  name: raw.name,
  initials: initialsOf(raw.name),
  avatarTone: toneOf(raw.tenant_user_id),
  level: raw.role as MemberLevel,
  uplineName: raw.parent_name ?? undefined,
  email: raw.email,
  referralCode: raw.referral_code ?? undefined,
  mtAccounts: raw.accounts,
  monthLots: num(raw.month_lots),
  totalLots: num(raw.lots),
  trades: raw.trades,
  commissionUsd: num(raw.commission_usd),
  availableBalance: num(raw.available_balance),
  pendingBalance: num(raw.pending_balance),
  totalWithdrawn: num(raw.total_withdrawn),
  lastTradeAt: raw.last_trade_at ?? undefined,
  joinedAt: (raw.linked_at ?? raw.created_at).slice(0, 10),
  status: statusOf(raw)
});

export const toUnownedAccount = (raw: AdminUnownedAccountRaw): UnownedMtAccountDto => ({
  account: raw.account_number,
  tenantCode: raw.tenant_code,
  platform: [raw.platform, raw.account_type, raw.currency].filter(Boolean).join(' · '),
  lastTradeAt: raw.last_trade_at?.slice(0, 10),
  monthLots: num(raw.month_lots),
  trades: raw.trades,
  rebateUsd: num(raw.rebate_usd)
});
