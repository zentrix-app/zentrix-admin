import { useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionKeys } from '@/features/subscriptions/api/queries';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { planService } from './service';
import type { SavePlanInput } from './types';

// Writes into the shared plans cache; nothing reaches a server
export function useSavePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SavePlanInput) =>
      planService.save(queryClient.getQueryData<PlanDto[]>(subscriptionKeys.plans()) ?? [], input),
    onSuccess: (plans) => queryClient.setQueryData(subscriptionKeys.plans(), plans)
  });
}
