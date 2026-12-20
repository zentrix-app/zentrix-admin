'use client';

import { DevelopersPanel } from '@/features/developers/components/developers-panel';
import { TenantFlagsPanel } from '@/features/flags/components/tenant-flags-panel';
import { usePlans, useSubscription } from '@/features/subscriptions/api/queries';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { TenantTab, tenantDetailHref } from '../../routes';
import { resolveTenantPlan } from '../../utils/plan';
import { PanelLoading } from './panel-loading';

// Current plan of a tenant from the subscription queries
function useTenantPlan(code: string): { plan: PlanDto | null; isLoading: boolean } {
  const plans = usePlans();
  const subscription = useSubscription(code);
  const info = resolveTenantPlan(plans.data ?? [], subscription.data ?? null);
  return { plan: info?.plan ?? null, isLoading: plans.isLoading || subscription.isLoading };
}

export function DevelopersTab({ code }: { code: string }) {
  const { plan, isLoading } = useTenantPlan(code);
  const loading = <PanelLoading label='Đang tải API & webhook' />;
  if (isLoading) return loading;
  return (
    <DevelopersPanel
      tenantCode={code}
      plan={plan}
      upgradeHref={tenantDetailHref(code, TenantTab.PLAN)}
      loading={loading}
    />
  );
}

export function FeaturesTab({ code }: { code: string }) {
  const { plan, isLoading } = useTenantPlan(code);
  const loading = <PanelLoading label='Đang tải tính năng' />;
  if (isLoading) return loading;
  return <TenantFlagsPanel tenantCode={code} plan={plan} loading={loading} />;
}
