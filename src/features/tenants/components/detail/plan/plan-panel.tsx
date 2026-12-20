'use client';

import { Icons } from '@/components/icons';
import { ZGrid, zSpan } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { usePlans, useSubscription, useTenantUsage } from '@/features/subscriptions/api/queries';
import type { TenantDto } from '../../../api/types';
import { resolveTenantPlan } from '../../../utils/plan';
import { DetailEmpty } from '../detail-empty';
import { PanelLoading } from '../panel-loading';
import { PlanCard } from './plan-card';
import { UsageCard } from './usage-card';

export function PlanPanel({ tenant }: { tenant: TenantDto }) {
  const plans = usePlans();
  const subscription = useSubscription(tenant.code);
  const usage = useTenantUsage(tenant.code);

  if (plans.isLoading || subscription.isLoading || usage.isLoading) {
    return <PanelLoading label='Đang tải gói của sàn' />;
  }

  const info = resolveTenantPlan(plans.data ?? [], subscription.data ?? null);
  if (!info) {
    return (
      <DetailEmpty
        icon={<Icons.stack2 size={18} />}
        title='Sàn chưa có gói dịch vụ'
        description='Gán gói để mở giới hạn usage và tính năng cho sàn này.'
        actionLabel='Xem các gói'
        actionHref={ADMIN_ROUTES.plans}
        primary
      />
    );
  }

  return (
    <ZGrid>
      <div className={zSpan(5)}>
        <PlanCard
          plan={info.plan}
          subscription={info.subscription}
          plans={plans.data ?? []}
          tenantName={tenant.name}
        />
      </div>
      <div className={zSpan(7)}>
        <UsageCard plan={info.plan} usage={usage.data ?? null} />
      </div>
    </ZGrid>
  );
}
