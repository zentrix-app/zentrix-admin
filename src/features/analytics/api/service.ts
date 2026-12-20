import { buildDataset } from './mock';
import type { AnalyticsDataset } from './types';

let cached: AnalyticsDataset | null = null;

// No metrics API in the backend yet; resolves a deterministic sample dataset
export const analyticsService = {
  async dataset(): Promise<AnalyticsDataset> {
    cached ??= buildDataset();
    return cached;
  }
};
