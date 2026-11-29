'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZButton, ZGrid, zSpan } from '@/components/zentrix/primitives';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { usePlansData } from '../use-plans-data';
import { formatUsd, planStatsOf } from '../utils';
import { PlanCard } from './plan-card';
import { PlanCompareTable } from './plan-compare-table';
import { PlanFormDialog } from './plan-form-dialog';
import { PlanTenantsCard } from './plan-tenants-card';

interface EditorState {
  open: boolean;
  plan: PlanDto | null;
  // Remounts the form so each open starts from fresh values
  nonce: number;
}

export function PlansView() {
  const data = usePlansData();
  const [editor, setEditor] = React.useState<EditorState>({ open: false, plan: null, nonce: 0 });
  const openEditor = (plan: PlanDto | null) =>
    setEditor((prev) => ({ open: true, plan, nonce: prev.nonce + 1 }));

  return (
    <PageContainer
      isLoading={data.isLoading}
      pageEyebrow={`Khách hàng · ${data.plans.length} gói · MRR ${formatUsd(data.totalMrrUsd)}`}
      pageTitle='Gói dịch vụ'
      pageHeaderAction={
        <ZButton variant='primary' onClick={() => openEditor(null)}>
          <Icons.add aria-hidden='true' /> Tạo gói
        </ZButton>
      }
    >
      <div className='flex flex-col gap-5 max-[760px]:gap-3.5'>
        <div className='grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-5 max-[760px]:gap-3.5'>
          {data.plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              stats={planStatsOf(data.stats, plan.id)}
              onEdit={openEditor}
            />
          ))}
        </div>
        <ZGrid className='max-[760px]:gap-3.5'>
          <div className={zSpan(8)}>
            <PlanCompareTable plans={data.plans} />
          </div>
          <div className={zSpan(4)}>
            <PlanTenantsCard
              subscriptions={data.subscriptions}
              planById={data.planById}
              tenantByCode={data.tenantByCode}
            />
          </div>
        </ZGrid>
      </div>
      <PlanFormDialog
        key={editor.nonce}
        open={editor.open}
        plan={editor.plan}
        onOpenChange={(open) => setEditor((prev) => ({ ...prev, open }))}
      />
    </PageContainer>
  );
}
