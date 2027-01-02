import { StatementSource } from '@/features/statements/types';
import type { AdminStatementRaw, AdminTenantRaw } from '@/lib/services/admin.types';
import { sumDecimal } from '@/lib/decimal';
import { initialsOf, num, realEmail, toneOf } from '@/lib/identity';
import { hoursSince, timeAgo } from '@/lib/relative-time';
import { toRoleShares } from '@/lib/role-shares';
import { formatDayMonth, markInitial } from '../utils/format';
import {
  HealthLevel,
  StatementStatus,
  TenantBackendStatus,
  TenantSetupGap,
  type TenantDto,
  type TenantSignal,
  type TenantStatementDto,
  TenantStatus
} from './types';

// Webhook health by hours since the last trade arrived
const WEBHOOK_OK_HOURS = 6;
const WEBHOOK_WARN_HOURS = 48;
// A statement older than this many days counts as late
const STATEMENT_LATE_DAYS = 2;
const DAY_MS = 86_400_000;

const STATEMENT_SIGNAL: Record<string, Pick<TenantSignal, 'level' | 'headline'>> = {
  PROCESSED: { level: HealthLevel.OK, headline: 'Đã xử lý' },
  PARTIAL: { level: HealthLevel.WARN, headline: 'Một phần' },
  FAILED: { level: HealthLevel.DOWN, headline: 'Thất bại' }
};

function ssoSignal(raw: AdminTenantRaw): TenantSignal {
  return raw.sso_configured
    ? { level: HealthLevel.OK, label: 'Đã cấu hình', headline: 'Đã cấu hình', hint: 'OIDC' }
    : { level: HealthLevel.DOWN, label: 'Chưa cấu hình', hint: 'Thiếu issuer hoặc client id' };
}

function webhookSignal(raw: AdminTenantRaw, now: number): TenantSignal {
  const at = raw.last_trade_received_at;
  if (!at)
    return { level: HealthLevel.NONE, label: 'Chưa nhận lệnh', hint: 'Sàn chưa gửi lệnh nào' };
  const hours = hoursSince(at, now);
  const level =
    hours <= WEBHOOK_OK_HOURS
      ? HealthLevel.OK
      : hours <= WEBHOOK_WARN_HOURS
        ? HealthLevel.WARN
        : HealthLevel.DOWN;
  const ago = timeAgo(at, now);
  return {
    level,
    label: ago,
    headline: level === HealthLevel.OK ? 'Nhận đều' : 'Lâu chưa có lệnh',
    hint: `Lệnh gần nhất ${ago}`
  };
}

function statementSignal(raw: AdminTenantRaw, now: number): TenantSignal {
  const st = raw.last_statement;
  if (!st) return { level: HealthLevel.NONE, label: 'Chưa có', hint: 'Chưa nhận sao kê nào' };
  const day = formatDayMonth(st.date);
  const meta = STATEMENT_SIGNAL[st.status] ?? { level: HealthLevel.INFO, headline: st.status };
  const late = now - Date.parse(`${st.date}T00:00:00Z`) > STATEMENT_LATE_DAYS * DAY_MS;
  const level = late && meta.level === HealthLevel.OK ? HealthLevel.WARN : meta.level;
  return {
    level,
    label: `${meta.headline} ${day}`,
    headline: late ? `Trễ, gần nhất ${day}` : `${day} ${meta.headline?.toLowerCase()}`,
    hint: `${st.source === 'PULL' ? 'Tự kéo' : 'Tải lên'} · nhận ${timeAgo(st.received_at, now)}`
  };
}

function setupGaps(raw: AdminTenantRaw): TenantSetupGap[] {
  const gaps: TenantSetupGap[] = [];
  if (!raw.sso_configured) gaps.push(TenantSetupGap.SSO);
  if (!raw.f0) gaps.push(TenantSetupGap.F0);
  return gaps;
}

// Nothing ever came from the broker and nobody signed in
const isUntouched = (raw: AdminTenantRaw): boolean =>
  !raw.f0 && !raw.last_trade_received_at && raw.members.total === 0;

// A new tenant starts SUSPENDED, so the backend status alone cannot tell it from one that was paused
function statusOf(raw: AdminTenantRaw, gaps: TenantSetupGap[]): TenantStatus {
  if (raw.status === TenantBackendStatus.ACTIVE) {
    return gaps.length ? TenantStatus.SETUP : TenantStatus.ACTIVE;
  }
  return raw.status === TenantBackendStatus.SUSPENDED && isUntouched(raw)
    ? TenantStatus.SETUP
    : TenantStatus.PAUSED;
}

export function toTenant(raw: AdminTenantRaw, now: number = Date.now()): TenantDto {
  const gaps = setupGaps(raw);
  const shares = toRoleShares(raw.window.shares);
  const memberRecalled = raw.window.commission_recalled_usd;
  return {
    id: raw.id,
    code: raw.code,
    brokerCode: raw.code,
    name: raw.name,
    billingEmail: raw.billing_email,
    initial: markInitial(raw.name),
    markTone: toneOf(raw.code),
    status: statusOf(raw, gaps),
    isActive: raw.status === TenantBackendStatus.ACTIVE,
    setupGaps: gaps,
    createdAt: raw.created_at,
    memberCount: raw.members.total,
    f0Count: raw.members.f0,
    f0Names: raw.f0_names,
    f1Count: raw.members.f1,
    f2Count: raw.members.f2,
    unlinkedCount: raw.members.unlinked,
    tradingAccountCount: raw.trading_accounts,
    unownedAccountCount: raw.unowned_accounts,
    partnerClientCount: raw.partner_clients,
    monthCommissionUsd: num(raw.window.month_commission_usd),
    commission30dUsd: num(raw.window.commission_usd),
    commission30d: shares && {
      net: raw.window.commission_usd,
      // Older backends only tell what the broker paid and recalled
      gross: memberRecalled
        ? sumDecimal(raw.window.commission_usd, memberRecalled)
        : raw.window.rebate_usd,
      recalled: memberRecalled ?? raw.window.clawback_usd,
      shares
    },
    trades30d: raw.window.trades,
    lots30d: num(raw.window.lots),
    clawback30dUsd: num(raw.window.clawback_usd),
    runningWithdrawalUsdt: num(raw.withdrawals_in_progress_amount),
    runningWithdrawalCount: raw.withdrawals_in_progress,
    reviewWithdrawalCount: raw.withdrawals_in_review,
    pendingApprovalCount: raw.withdrawals_pending_approval ?? 0,
    lastTradeAt: raw.last_trade_received_at ?? undefined,
    sso: ssoSignal(raw),
    webhook: webhookSignal(raw, now),
    statement: statementSignal(raw, now),
    f0: raw.f0
      ? {
          name: raw.f0.name,
          initials: initialsOf(raw.f0.name),
          email: realEmail(raw.f0.email),
          brokerClientId: raw.f0.client_id,
          since: raw.f0.since
        }
      : undefined
  };
}

const STATEMENT_STATUSES = new Set<string>(Object.values(StatementStatus));

// Statuses the admin does not know yet read as pending, never as processed
export const statementStatusOf = (status: string): StatementStatus =>
  STATEMENT_STATUSES.has(status) ? (status as StatementStatus) : StatementStatus.PENDING;

export const toTenantStatement = (raw: AdminStatementRaw): TenantStatementDto => ({
  id: raw.id,
  date: raw.date,
  status: statementStatusOf(raw.status),
  source:
    raw.source === StatementSource.ADMIN_UPLOAD
      ? StatementSource.ADMIN_UPLOAD
      : StatementSource.AUTO,
  linesTotal: raw.lines_total,
  linesAccepted: raw.lines_accepted,
  linesRejected: raw.lines_rejected,
  error: raw.error ?? undefined,
  receivedAt: raw.received_at
});
