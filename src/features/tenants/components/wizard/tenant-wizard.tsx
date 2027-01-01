'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { ListDetailSkeleton } from '@/components/layout/page-skeletons';
import { ZGrid, zSpan } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { PanelError } from '../detail/panel-error';
import { TenantHeaderSlot } from '../shared/tenant-header-slot';
import { StepInfo } from './step-info';
import { StepReview } from './step-review';
import { StepSso } from './step-sso';
import { useWizard, WizardProvider } from './wizard-context';
import { WIZARD_STEPS, WizardStep } from './wizard-config';
import { WizardRail } from './wizard-rail';
import { WizardSuccess } from './wizard-success';

const STEP_VIEWS: Record<WizardStep, React.ComponentType> = {
  [WizardStep.INFO]: StepInfo,
  [WizardStep.SSO]: StepSso,
  [WizardStep.REVIEW]: StepReview
};

function WizardBody() {
  const { step, created } = useWizard();
  const StepView = STEP_VIEWS[step];
  if (created) return <WizardSuccess />;
  return (
    <ZGrid>
      <aside aria-label='Các bước' className={zSpan(3)}>
        <WizardRail />
      </aside>
      <div className='col-span-12 min-w-0 min-[1181px]:col-span-9'>
        <StepView />
      </div>
    </ZGrid>
  );
}

function WizardGate() {
  const { admin, isSuperAdmin, isLoading } = useCurrentAdmin();
  if (isLoading) return <ListDetailSkeleton list={4} />;
  if (!isSuperAdmin) {
    return (
      <PanelError
        title={admin ? 'Bạn không có quyền thêm sàn' : 'Chưa đọc được quyền của tài khoản'}
        detail={admin ? 'Chỉ quản trị viên toàn quyền mới tạo được sàn mới.' : 'Hãy tải lại trang.'}
      />
    );
  }
  return (
    <WizardProvider>
      <WizardBody />
    </WizardProvider>
  );
}

export function TenantWizard() {
  return (
    <PageContainer
      pageEyebrow={`${WIZARD_STEPS.length} bước, sàn mới ở trạng thái tạm ngưng`}
      pageTitle='Thêm sàn'
    >
      <TenantHeaderSlot
        crumbs={[{ label: 'Sàn đối tác', href: ADMIN_ROUTES.tenants }, { label: 'Thêm sàn' }]}
      />
      <WizardGate />
    </PageContainer>
  );
}
