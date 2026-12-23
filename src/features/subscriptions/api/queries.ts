import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SubscriptionBody } from '@/lib/services/platform.types';
import { subscriptionService } from './service';

// Plans, subscriptions, usage and billing change together, so they share one root key
export const PLATFORM_KEY = ['platform'] as const;

export const subscriptionKeys = {
  all: [...PLATFORM_KEY, 'subscriptions'] as const,
  plans: () => [...subscriptionKeys.all, 'plans'] as const,
  list: () => [...subscriptionKeys.all, 'list'] as const,
  usage: (month: string) => [...subscriptionKeys.all, 'usage', month] as const
};

export function usePlans() {
  return useQuery({
    queryKey: subscriptionKeys.plans(),
    queryFn: () => subscriptionService.plans()
  });
}

export function useSubscriptions() {
  return useQuery({
    queryKey: subscriptionKeys.list(),
    queryFn: () => subscriptionService.subscriptions()
  });
}

export function useUsage(month: string) {
  return useQuery({
    queryKey: subscriptionKeys.usage(month),
    queryFn: () => subscriptionService.usage(month)
  });
}

// Mutation that refreshes every plan, subscription, usage and billing view
export function usePlatformMutation<TInput, TOutput>(run: (input: TInput) => Promise<TOutput>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSettled: () => queryClient.invalidateQueries({ queryKey: PLATFORM_KEY })
  });
}

export const useSaveSubscription = () =>
  usePlatformMutation((input: { tenantId: string; body: SubscriptionBody }) =>
    subscriptionService.save(input.tenantId, input.body)
  );

export const useCancelSubscription = () => usePlatformMutation(subscriptionService.cancel);
