import { ZRange } from '@/components/zentrix/range-select';
import { adminService } from '@/lib/services/admin.service';
import { toAgent } from './mapper';
import type { AgentDto } from './types';

const DAY_MS = 86_400_000;

export const RANGE_DAYS: Record<ZRange, number> = {
  [ZRange.DAYS_7]: 7,
  [ZRange.DAYS_30]: 30,
  [ZRange.DAYS_90]: 90,
  [ZRange.MONTHS_6]: 182,
  [ZRange.MONTHS_12]: 365
};

export const agentService = {
  async list(range: ZRange): Promise<AgentDto[]> {
    const from = new Date(Date.now() - RANGE_DAYS[range] * DAY_MS).toISOString();
    return (await adminService.agents({ from })).map(toAgent);
  }
};
