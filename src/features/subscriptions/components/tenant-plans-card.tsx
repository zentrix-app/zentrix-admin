'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { ZCard, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { CardHeading } from '@/features/plans/components/card-heading';
import type { TenantDto } from '@/features/tenants/api/types';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import { apiErrorMessage } from '@/lib/api-error';
import { useCancelSubscription } from '../api/queries';
import type { PlanDto, SubscriptionDto } from '../api/types';
import { isLive } from '../schema';
import { SubscriptionDialog } from './subscription-dialog';
import { TenantPlanRow } from './tenant-plan-row';

const COLUMNS = ['Sàn', 'Gói', 'Trạng thái', 'Chu kỳ', 'Kỳ kế tiếp'] as const;

interface TenantPlansCardProps {
  tenants: TenantDto[];
  plans: PlanDto[];
  subscriptions: SubscriptionDto[];
  canEdit: boolean;
}

// Every tenant with its plan; the place where plans are assigned, changed and canceled
export function TenantPlansCard({ tenants, plans, subscriptions, canEdit }: TenantPlansCardProps) {
  const { scope } = useTenantScope();
  const cancel = useCancelSubscription();
  const [editing, setEditing] = React.useState<TenantDto | null>(null);
  const [canceling, setCanceling] = React.useState<TenantDto | null>(null);
  const byTenant = React.useMemo(
    () => new Map(subscriptions.map((s) => [s.tenantId, s])),
    [subscriptions]
  );
  const visible = tenants.filter((t) => inScope(scope, t.code));
  const liveCount = visible.filter((t) => isLive(byTenant.get(t.id))).length;

  const confirmCancel = async () => {
    if (!canceling) return;
    try {
      await cancel.mutateAsync(canceling.id);
      toast.success(`Đã huỷ gói của ${canceling.name}`);
      setCanceling(null);
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Chưa huỷ được gói'));
    }
  };

  return (
    <ZCard aria-label='Gói của từng sàn'>
      <CardHeading
        title='Gói của từng sàn'
        subtitle={`${liveCount} trên ${visible.length} sàn đang có gói`}
      />
      <ZTable wrapperClassName='mt-3 pb-2'>
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <ZTh key={col}>{col}</ZTh>
            ))}
            <ZTh align='right'>Giá mỗi tháng</ZTh>
            {canEdit && (
              <ZTh align='right'>
                <span className='sr-only'>Thao tác</span>
              </ZTh>
            )}
          </tr>
        </thead>
        <tbody>
          {visible.map((tenant) => (
            <TenantPlanRow
              key={tenant.id}
              tenant={tenant}
              subscription={byTenant.get(tenant.id)}
              canAssign={plans.length > 0}
              onEdit={canEdit ? () => setEditing(tenant) : undefined}
              onCancel={canEdit ? () => setCanceling(tenant) : undefined}
            />
          ))}
          {!visible.length && (
            <tr>
              <ZTd colSpan={COLUMNS.length + 2} className='text-z-muted py-10 text-center'>
                Chưa có sàn nào trong phạm vi đang chọn
              </ZTd>
            </tr>
          )}
        </tbody>
      </ZTable>
      {editing && (
        <SubscriptionDialog
          tenant={editing}
          plans={plans}
          subscription={byTenant.get(editing.id)}
          onClose={() => setEditing(null)}
        />
      )}
      {canceling && (
        <ZConfirm
          open
          onOpenChange={(open) => !open && setCanceling(null)}
          title={`Huỷ gói của ${canceling.name}?`}
          description='Gói dừng ngay hôm nay và phí kỳ đang chạy không được hoàn. Sàn vẫn hoạt động bình thường.'
          confirmLabel='Huỷ gói'
          pending={cancel.isPending}
          onConfirm={() => void confirmCancel()}
        />
      )}
    </ZCard>
  );
}
