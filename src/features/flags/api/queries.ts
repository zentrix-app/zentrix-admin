import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { flagService } from './service';

export const flagKeys = {
  all: ['flags'] as const
};

export function useFeatureFlags() {
  return useQuery({ queryKey: flagKeys.all, queryFn: () => flagService.list() });
}

function useFlagMutation<T>(run: (input: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSettled: () => queryClient.invalidateQueries({ queryKey: flagKeys.all })
  });
}

export const useSetFlag = () => useFlagMutation(flagService.setGlobal);

export const useSetTenantFlag = () => useFlagMutation(flagService.setTenant);
