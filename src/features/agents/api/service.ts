import { ZRange } from '@/components/zentrix/range-select';
import { reportDaysAgo } from '@/lib/report-day';
import { adminService } from '@/lib/services/admin.service';
import { toAgent } from './mapper';
import type { AgentDto } from './types';

export const RANGE_DAYS: Record<ZRange, number> = {
  [ZRange.DAYS_7]: 7,
  [ZRange.DAYS_30]: 30,
  [ZRange.DAYS_90]: 90,
  [ZRange.MONTHS_6]: 182,
  [ZRange.MONTHS_12]: 365
};

export const agentService = {
  async list(range: ZRange): Promise<AgentDto[]> {
    // N report days ending today, starting at 00:00 Vietnam time like the backend's day buckets
    const from = reportDaysAgo(RANGE_DAYS[range] - 1);
    return (await adminService.agents({ from })).map(toAgent);
  }
};
