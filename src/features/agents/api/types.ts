import type { ZAvatarTone } from '@/components/zentrix/primitives';

export interface AgentTopTraderDto {
  name: string;
  commissionUsd: number;
}

// One F1 agent with branch totals for the requested period
export interface AgentDto {
  id: string;
  tenantCode: string;
  name: string;
  initials: string;
  avatarTone: ZAvatarTone;
  referralCode: string;
  traders: number;
  lots: number;
  commissionUsd: number;
  // Signed % change against the previous period
  changePct: number;
  // Share of commission clawed back in the period
  clawbackPct: number;
  // Commission split for referral levels 1 and 2
  r1Pct: number;
  r2Pct: number;
  // Relative commission shape across the period, oldest first
  trend: number[];
  topTraders: AgentTopTraderDto[];
}
