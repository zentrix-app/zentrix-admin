import { useQuery } from '@tanstack/react-query';
import { flagService } from './service';

export const flagKeys = {
  all: ['flags'] as const,
  list: () => [...flagKeys.all, 'list'] as const
};

export function useFeatureFlags() {
  return useQuery({ queryKey: flagKeys.list(), queryFn: () => flagService.list() });
}
