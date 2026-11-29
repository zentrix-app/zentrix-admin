import { useQuery } from '@tanstack/react-query';
import { analyticsService } from './service';

export const analyticsKeys = {
  all: ['analytics'] as const,
  dataset: () => [...analyticsKeys.all, 'dataset'] as const
};

export function useAnalyticsDataset() {
  return useQuery({
    queryKey: analyticsKeys.dataset(),
    queryFn: () => analyticsService.dataset(),
    staleTime: Infinity
  });
}
