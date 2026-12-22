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
  // Traders with at least one trade in the period
  activeTraders: number;
  trades: number;
  lots: number;
  commissionUsd: number;
  // Signed % change against the previous period of equal length; null when it had none
  changePct: number | null;
  // Share of commission clawed back in the period
  clawbackPct: number;
  // Active agreement rates: R1 the F0 gives this F1, R2 this F1's default for its F2s
  r1Pct: number | null;
  r2Pct: number | null;
  // Commission per day across the period, oldest first
  trend: number[];
  topTraders: AgentTopTraderDto[];
}
