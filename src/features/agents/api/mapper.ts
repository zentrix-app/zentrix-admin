import { initialsOf, num, toneOf } from '@/lib/identity';
import type { AdminAgentRaw } from '@/lib/services/admin.types';
import type { AgentDto } from './types';

const pct = (part: number, whole: number): number => (whole ? (part / whole) * 100 : 0);
// Null or absent means no rate applies, never a default one
const rate = (value?: string | null): number | null => (value ? num(value) : null);

export function toAgent(raw: AdminAgentRaw): AgentDto {
  const commission = num(raw.commission_usd);
  const prev = num(raw.prev_commission_usd);
  const branchRecalled = num(raw.clawback_usd);
  return {
    id: raw.tenant_user_id,
    tenantCode: raw.tenant_code,
    name: raw.name,
    initials: initialsOf(raw.name),
    avatarTone: toneOf(raw.tenant_user_id),
    traders: raw.traders,
    activeTraders: raw.active_traders,
    trades: raw.trades,
    lots: num(raw.lots),
    commissionUsd: commission,
    branchUsd: num(raw.rebate_usd) - branchRecalled,
    branchRecalledUsd: branchRecalled,
    changePct: prev ? ((commission - prev) / Math.abs(prev)) * 100 : commission ? null : 0,
    // Share of the gross trade rebate that was clawed back
    clawbackPct: pct(branchRecalled, num(raw.rebate_usd)),
    r1Pct: rate(raw.r1),
    r2Pct: rate(raw.r2),
    trend: raw.trend.map(num),
    topTraders: raw.top_traders.map((t) => ({
      id: t.tenant_user_id,
      name: t.name,
      self: t.tenant_user_id === raw.tenant_user_id,
      commissionUsd: num(t.commission_usd)
    }))
  };
}
