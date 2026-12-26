import { initialsOf, num, toneOf } from '@/lib/identity';
import type { AdminAgentRaw } from '@/lib/services/admin.types';
import type { AgentDto } from './types';

const pct = (part: number, whole: number): number => (whole ? (part / whole) * 100 : 0);
// Null or absent means no rate applies, never a default one
const rate = (value?: string | null): number | null => (value ? num(value) : null);

export function toAgent(raw: AdminAgentRaw): AgentDto {
  const commission = num(raw.commission_usd);
  const prev = num(raw.prev_commission_usd);
  return {
    id: raw.tenant_user_id,
    tenantCode: raw.tenant_code,
    name: raw.name,
    initials: initialsOf(raw.name),
    avatarTone: toneOf(raw.tenant_user_id),
    referralCode: raw.referral_code ?? '',
    traders: raw.traders,
    activeTraders: raw.active_traders,
    trades: raw.trades,
    lots: num(raw.lots),
    commissionUsd: commission,
    changePct: prev ? ((commission - prev) / Math.abs(prev)) * 100 : commission ? null : 0,
    // Share of the gross trade rebate that was clawed back
    clawbackPct: pct(Math.abs(num(raw.clawback_usd)), num(raw.rebate_usd)),
    r1Pct: rate(raw.r1),
    r2Pct: rate(raw.r2),
    trend: raw.trend.map(num),
    topTraders: raw.top_traders.map((t) => ({ name: t.name, commissionUsd: num(t.commission_usd) }))
  };
}
