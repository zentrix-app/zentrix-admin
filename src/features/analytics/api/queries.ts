import { useQuery } from '@tanstack/react-query';
import { analyticsService } from './service';

// Facts cover a year; refresh often enough to pick up new trades
const DATASET_REFRESH_MS = 5 * 60_000;

export const analyticsKeys = {
  all: ['analytics'] as const,
  dataset: () => [...analyticsKeys.all, 'dataset'] as const
};

export function useAnalyticsDataset() {
  return useQuery({
    queryKey: analyticsKeys.dataset(),
    queryFn: () => analyticsService.dataset(),
    staleTime: DATASET_REFRESH_MS,
    refetchInterval: DATASET_REFRESH_MS
  });
}
