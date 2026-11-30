'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZGrid, ZTenantMark, zSpan } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { ONBOARDING_STEP_COUNT } from '../../constants';
import { markInitial } from '../../utils/format';
import { EntityHead } from '../shared/entity-head';
import { TenantHeaderSlot } from '../shared/tenant-header-slot';
import { ToastButton } from '../shared/toast-button';
import { StepF0 } from './step-f0';
import { StepInfo } from './step-info';
import { StepOpen } from './step-open';
import { StepSso } from './step-sso';
import { StepTradeData } from './step-trade-data';
import { useWizard, WizardProvider, type WizardPrefill } from './wizard-context';
import { WizardStep } from './wizard-config';
import { WizardRail } from './wizard-rail';
import { WizardSuccess } from './wizard-success';
import { WIZARD_MARK_TONE } from './wizard-sample';

const STEP_VIEWS: Record<WizardStep, React.ComponentType> = {
  [WizardStep.INFO]: StepInfo,
  [WizardStep.SSO]: StepSso,
  [WizardStep.TRADE_DATA]: StepTradeData,
  [WizardStep.F0]: StepF0,
  [WizardStep.OPEN]: StepOpen
};

function WizardHead() {
  const { step, name, savedAt } = useWizard();
  return (
    <>
      <TenantHeaderSlot
        crumbs={[
          { label: 'Sàn đối tác', href: ADMIN_ROUTES.tenants },
          { label: 'Thêm sàn' },
          { label: `Bước ${step}` }
        ]}
      />
      <EntityHead
        compact
        mark={
          <ZTenantMark
            initial={markInitial(name)}
            tone={WIZARD_MARK_TONE}
            className='size-12 rounded-[14px] text-[20px]'
          />
        }
        title={name}
        subtitle={`Bước ${step} trên ${ONBOARDING_STEP_COUNT} · tự lưu nháp${savedAt ? ` lúc ${savedAt}` : ''}`}
        actions={
          <ToastButton message='Gửi hướng dẫn kết nối cho sàn'>
            <Icons.zSend size={16} /> Gửi hướng dẫn cho sàn
          </ToastButton>
        }
      />
    </>
  );
}

function WizardView() {
  const { step, opened } = useWizard();
  const StepView = STEP_VIEWS[step];
  return (
    <PageContainer>
      <WizardHead />
      {opened ? (
        <WizardSuccess />
      ) : (
        <ZGrid>
          <aside aria-label='Các bước' className={zSpan(3)}>
            <WizardRail />
          </aside>
          {/* Key remounts the step form with the latest draft */}
          <div className='col-span-12 min-w-0 min-[1181px]:col-span-9'>
            <StepView key={step} />
          </div>
        </ZGrid>
      )}
    </PageContainer>
  );
}

interface TenantWizardProps {
  step: WizardStep;
  prefill?: WizardPrefill;
  brokerCode?: string;
}

export function TenantWizard({ step, prefill, brokerCode }: TenantWizardProps) {
  return (
    <WizardProvider step={step} prefill={prefill} brokerCode={brokerCode}>
      <WizardView />
    </WizardProvider>
  );
}
