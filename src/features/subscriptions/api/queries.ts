import { useQuery } from '@tanstack/react-query';
import { subscriptionService } from './service';

export const subscriptionKeys = {
  all: ['subscriptions'] as const,
  plans: () => [...subscriptionKeys.all, 'plans'] as const,
  list: () => [...subscriptionKeys.all, 'list'] as const,
  detail: (code: string) => [...subscriptionKeys.all, 'detail', code] as const,
  usage: () => [...subscriptionKeys.all, 'usage'] as const,
  tenantUsage: (code: string) => [...subscriptionKeys.all, 'usage', code] as const
};

export function usePlans() {
  return useQuery({
    queryKey: subscriptionKeys.plans(),
    queryFn: () => subscriptionService.plans(),
    // Sample catalog edits live only in cache; never refetch over them
    staleTime: Infinity
  });
}

export function useSubscriptions() {
  return useQuery({
    queryKey: subscriptionKeys.list(),
    queryFn: () => subscriptionService.subscriptions()
  });
}

export function useSubscription(code: string) {
  return useQuery({
    queryKey: subscriptionKeys.detail(code),
    queryFn: () => subscriptionService.subscription(code)
  });
}

export function useUsage() {
  return useQuery({
    queryKey: subscriptionKeys.usage(),
    queryFn: () => subscriptionService.usage()
  });
}

export function useTenantUsage(code: string) {
  return useQuery({
    queryKey: subscriptionKeys.tenantUsage(code),
    queryFn: () => subscriptionService.tenantUsage(code)
  });
}
