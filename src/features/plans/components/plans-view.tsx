'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { KpiTableSkeleton } from '@/components/layout/page-skeletons';
import { ZButton, ZCard, ZCardBody, ZGrid, zSpan } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { TenantPlansCard } from '@/features/subscriptions/components/tenant-plans-card';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { PanelError } from '@/features/tenants/components/detail/panel-error';
import { apiErrorMessage } from '@/lib/api-error';
import { useArchivePlan } from '../api/queries';
import { usePlansData } from '../use-plans-data';
import { formatUsd, planStatsOf } from '../utils';
import { PlanCard } from './plan-card';
import { PlanCompareTable } from './plan-compare-table';
import { PlanFormDialog } from './plan-form-dialog';
import { PlansEmpty } from './plans-empty';

interface EditorState {
  open: boolean;
  plan: PlanDto | null;
  // Remounts the form so each open starts from fresh values
  nonce: number;
}

export function PlansView() {
  const data = usePlansData();
  const { isSuperAdmin } = useCurrentAdmin();
  const archive = useArchivePlan();
  const [editor, setEditor] = React.useState<EditorState>({ open: false, plan: null, nonce: 0 });
  const [archiving, setArchiving] = React.useState<PlanDto | null>(null);
  const openEditor = (plan: PlanDto | null) =>
    setEditor((prev) => ({ open: true, plan, nonce: prev.nonce + 1 }));

  const confirmArchive = async () => {
    if (!archiving) return;
    try {
      await archive.mutateAsync(archiving.id);
      toast.success(`Đã lưu trữ gói ${archiving.name}`);
      setArchiving(null);
    } catch (err) {
      toast.error(
        apiErrorMessage(err, 'Chưa lưu trữ được gói', { 409: 'Còn sàn đang dùng gói này' })
      );
    }
  };

  return (
    <PageContainer
      isLoading={data.isLoading}
      customSkeleton={<KpiTableSkeleton />}
      pageEyebrow={
        data.error
          ? 'Nền tảng'
          : `Nền tảng · ${data.plans.length} gói · phí gói ${formatUsd(data.totalFeesUsd)} / tháng`
      }
      pageTitle='Gói dịch vụ'
      pageHeaderAction={
        isSuperAdmin && (
          <ZButton variant='primary' onClick={() => openEditor(null)}>
            <Icons.add aria-hidden='true' /> Tạo gói
          </ZButton>
        )
      }
    >
      {data.error ? (
        <ZCard>
          <ZCardBody>
            <PanelError
              title='Không tải được gói dịch vụ'
              detail={apiErrorMessage(data.error, 'Có lỗi khi tải dữ liệu')}
              onRetry={() => void data.refetch()}
              retrying={data.isFetching}
            />
          </ZCardBody>
        </ZCard>
      ) : (
        <div className='flex flex-col gap-5 max-[760px]:gap-3.5'>
          {data.plans.length === 0 && (
            <PlansEmpty onCreate={isSuperAdmin ? () => openEditor(null) : undefined} />
          )}
          <div className='grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-5 max-[760px]:gap-3.5'>
            {data.plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                stats={planStatsOf(data.stats, plan.id)}
                onEdit={isSuperAdmin ? openEditor : undefined}
                onArchive={isSuperAdmin ? setArchiving : undefined}
              />
            ))}
          </div>
          <ZGrid className='max-[760px]:gap-3.5'>
            {data.plans.length > 1 && (
              <div className={zSpan(12)}>
                <PlanCompareTable plans={data.plans} />
              </div>
            )}
            <div className={zSpan(12)}>
              <TenantPlansCard
                tenants={data.tenants}
                plans={data.plans}
                subscriptions={data.subscriptions}
                canEdit={isSuperAdmin}
              />
            </div>
          </ZGrid>
        </div>
      )}
      <PlanFormDialog
        key={editor.nonce}
        open={editor.open}
        plan={editor.plan}
        onOpenChange={(open) => setEditor((prev) => ({ ...prev, open }))}
      />
      {archiving && (
        <ZConfirm
          open
          onOpenChange={(open) => !open && setArchiving(null)}
          title={`Lưu trữ gói ${archiving.name}?`}
          description='Gói sẽ không còn trong danh sách và không gán cho sàn được nữa. Hoá đơn cũ không đổi.'
          confirmLabel='Lưu trữ'
          pending={archive.isPending}
          onConfirm={() => void confirmArchive()}
        />
      )}
    </PageContainer>
  );
}
