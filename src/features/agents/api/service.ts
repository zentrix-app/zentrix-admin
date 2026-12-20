import { ZRange } from '@/components/zentrix/range-select';
import { MOCK_AGENTS } from './mock';
import { AgentDto } from './types';

interface RangeScale {
  // Multiplier for commission, lots and trader payouts
  volume: number;
  // Multiplier for active trader counts
  traders: number;
  // Multiplier for the period-over-period change
  change: number;
  // Phase shift so each period draws its own curve
  phase: number;
}

const RANGE_SCALE: Record<ZRange, RangeScale> = {
  [ZRange.DAYS_7]: { volume: 0.23, traders: 0.72, change: 1.6, phase: 0.9 },
  [ZRange.DAYS_30]: { volume: 1, traders: 1, change: 1, phase: 0 },
  [ZRange.DAYS_90]: { volume: 2.84, traders: 1.18, change: 0.7, phase: 1.7 },
  [ZRange.MONTHS_6]: { volume: 5.62, traders: 1.31, change: 0.55, phase: 2.4 },
  [ZRange.MONTHS_12]: { volume: 11.3, traders: 1.46, change: 0.4, phase: 3.1 }
};

const round = (value: number, digits: number): number => Number(value.toFixed(digits));

// Deterministic per-period view of the 30-day sample
function scaleAgent(agent: AgentDto, scale: RangeScale): AgentDto {
  if (scale.volume === 1) return agent;
  return {
    ...agent,
    traders: Math.max(1, Math.round(agent.traders * scale.traders)),
    lots: round(agent.lots * scale.volume, 2),
    commissionUsd: round(agent.commissionUsd * scale.volume, 2),
    changePct: round(agent.changePct * scale.change, 1),
    trend: agent.trend.map((v, i) => round(v * (1 + 0.08 * Math.sin(i * 0.9 + scale.phase)), 1)),
    topTraders: agent.topTraders.map((t) => ({
      ...t,
      commissionUsd: round(t.commissionUsd * scale.volume, 2)
    }))
  };
}

// No agent analytics API in the backend yet; resolves design sample data
export const agentService = {
  async list(range: ZRange): Promise<AgentDto[]> {
    const scale = RANGE_SCALE[range];
    return MOCK_AGENTS.map((agent) => scaleAgent(agent, scale));
  }
};
