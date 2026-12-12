import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ZRange } from '@/components/zentrix/range-select';
import { agentService } from './service';

export const agentKeys = {
  all: ['agents'] as const,
  list: (range: ZRange) => [...agentKeys.all, 'list', range] as const
};

export function useAgents(range: ZRange) {
  return useQuery({
    queryKey: agentKeys.list(range),
    queryFn: () => agentService.list(range),
    placeholderData: keepPreviousData
  });
}
