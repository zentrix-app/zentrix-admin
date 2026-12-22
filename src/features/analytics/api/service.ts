import { adminService } from '@/lib/services/admin.service';
import { toDataset } from './dataset';
import type { AnalyticsDataset } from './types';

export const analyticsService = {
  async dataset(): Promise<AnalyticsDataset> {
    return toDataset(await adminService.analytics());
  }
};
