import type { ZAvatarTone } from '@/components/zentrix/primitives';

export interface AgentTopTraderDto {
  id: string;
  name: string;
  // The F1's own trades
  self: boolean;
  // What the F1 earned from this trader, not what the trader got
  commissionUsd: number;
}

// One F1 agent with branch totals for the requested period
export interface AgentDto {
  id: string;
  tenantCode: string;
  name: string;
  initials: string;
  avatarTone: ZAvatarTone;
  traders: number;
  // Traders with at least one trade in the period
  activeTraders: number;
  trades: number;
  lots: number;
  // The F1's own share, net of clawbacks
  commissionUsd: number;
  // What the broker paid for the branch's trades, net of branchRecalledUsd: F0, F1 and F2 together
  branchUsd: number;
  branchRecalledUsd: number;
  // Signed % change against the previous period of equal length; null when it had none
  changePct: number | null;
  // Share of commission clawed back in the period
  clawbackPct: number;
  // Rates in force today, null without a deal: R1 is a share of the broker's payment, R2 a share of the branch's part
  r1Pct: number | null;
  r2Pct: number | null;
  // Commission per day across the period, oldest first
  trend: number[];
  topTraders: AgentTopTraderDto[];
}
