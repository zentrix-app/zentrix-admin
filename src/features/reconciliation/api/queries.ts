import { useQuery } from '@tanstack/react-query';
import { reconciliationService } from './service';

export const reconciliationKeys = {
  all: ['reconciliation'] as const,
  day: (date: string, tenantId?: string) => [...reconciliationKeys.all, date, tenantId] as const
};

export function useReconciliation(date: string, tenantId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: reconciliationKeys.day(date, tenantId),
    queryFn: () => reconciliationService.day(date, tenantId),
    enabled
  });
}
