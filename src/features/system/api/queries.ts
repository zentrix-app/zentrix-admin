import { useQuery } from '@tanstack/react-query';
import { systemService } from './service';

const SYSTEM_REFETCH_MS = 60_000;

export const systemKeys = {
  all: ['system'] as const,
  status: () => [...systemKeys.all, 'status'] as const
};

export function useSystemStatus() {
  return useQuery({
    queryKey: systemKeys.status(),
    queryFn: () => systemService.status(),
    refetchInterval: SYSTEM_REFETCH_MS
  });
}
