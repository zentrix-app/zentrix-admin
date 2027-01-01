'use client';

import type * as React from 'react';
import Link from 'next/link';
import { DetailSkeleton } from '@/components/layout/page-skeletons';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZNote,
  ZPill
} from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { useTenantConnection } from '../../api/admin-queries';
import type { TenantConnectionDto } from '../../api/connection';
import type { TenantDto } from '../../api/types';
import { ConnectionSection, connectionSectionHref, tenantDetailHref } from '../../routes';
import { useNewWebhookSecret } from '../../hooks/use-new-webhook-secret';
import { isNewTenant } from '../../utils/new-tenant';
import { SetupStep, setupSteps } from '../../utils/setup-steps';
import { WebhookSecretResult } from '../detail/webhook-secret-result';
import { ActivateButton } from './activate-button';
import { CopyHandoffButton } from './copy-handoff-button';
import { SetupStepRow } from './setup-step-row';

const STEP_TITLE: Record<SetupStep, string> = {
  [SetupStep.HANDOFF]: 'Gửi thông tin kết nối cho sàn',
  [SetupStep.SSO]: 'Điền cấu hình SSO',
  [SetupStep.WEBHOOK]: 'Tạo khóa webhook',
  [SetupStep.STATEMENT]: 'Khai báo sao kê',
  [SetupStep.ACTIVATE]: 'Kích hoạt sàn',
  [SetupStep.FIRST_DATA]: 'Chờ dữ liệu đầu tiên từ sàn'
};

// Steps done by filling in a card of the connection tab
const STEP_LINK: Partial<Record<SetupStep, { section: ConnectionSection; label: string }>> = {
  [SetupStep.SSO]: { section: ConnectionSection.SSO, label: 'Điền SSO' },
  [SetupStep.WEBHOOK]: { section: ConnectionSection.WEBHOOK, label: 'Tạo khóa' },
  [SetupStep.STATEMENT]: { section: ConnectionSection.STATEMENT, label: 'Khai báo' }
};

// Keeps names such as SSO in capitals
const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);

interface StepsProps {
  tenant: TenantDto;
  connection: TenantConnectionDto;
}

function SetupSteps({ tenant, connection }: StepsProps) {
  const { isSuperAdmin } = useCurrentAdmin();
  // Kept here because the step's own button goes away once the key exists
  const key = useNewWebhookSecret(tenant.id);
  const steps = setupSteps(tenant, connection);

  const actionOf = (step: SetupStep, blocked = false): React.ReactNode => {
    if (step === SetupStep.HANDOFF) {
      return <CopyHandoffButton tenantName={tenant.name} connection={connection} />;
    }
    if (step === SetupStep.ACTIVATE) {
      return <ActivateButton tenant={tenant} disabled={blocked} />;
    }
    if (step === SetupStep.WEBHOOK && isNewTenant(tenant)) {
      return (
        <ZButton size='sm' onClick={key.generate} disabled={key.busy}>
          Tạo khóa
        </ZButton>
      );
    }
    const link = STEP_LINK[step];
    return (
      link && (
        <ZButton asChild size='sm'>
          <Link href={connectionSectionHref(tenant.code, link.section)}>{link.label}</Link>
        </ZButton>
      )
    );
  };

  return (
    <ZCard tint aria-label='Các bước cài đặt sàn'>
      <ZCardHeader
        title='Cài đặt sàn'
        subtitle='Bảng này tự ẩn khi sàn đã kích hoạt và có dữ liệu đầu tiên'
        action={
          <ZPill tone='info'>
            {steps.filter((s) => s.done).length}/{steps.length} bước
          </ZPill>
        }
      />
      <ZCardBody>
        <ol className='m-0 list-none p-0'>
          {steps.map((status, i) => (
            <SetupStepRow
              key={status.step}
              index={i + 1}
              title={STEP_TITLE[status.step]}
              status={status}
              action={isSuperAdmin && !status.done && actionOf(status.step, status.blocked)}
            />
          ))}
        </ol>
      </ZCardBody>
      {key.secret && (
        <WebhookSecretResult tenantName={tenant.name} secret={key.secret} onClose={key.clear} />
      )}
    </ZCard>
  );
}

// One line for the other tabs, so the steps do not push their content down
function SetupSummary({ tenant, connection }: StepsProps) {
  const { isSuperAdmin } = useCurrentAdmin();
  const steps = setupSteps(tenant, connection);
  const left = steps.filter((s) => !s.done);
  const canActivate = left.some((s) => s.step === SetupStep.ACTIVATE && !s.blocked);
  return (
    <ZCard
      tint
      aria-label='Tiến độ cài đặt sàn'
      className='flex-row flex-wrap items-center gap-x-4 gap-y-2.5 px-6 py-4 max-[760px]:px-4'
    >
      <div className='min-w-0 flex-1 basis-[220px] text-[12px]'>
        <b>
          Cài đặt sàn: {steps.length - left.length}/{steps.length} bước.
        </b>{' '}
        <span className='text-z-muted'>
          Còn: {left.map((s) => lowerFirst(STEP_TITLE[s.step])).join(', ')}.
        </span>
      </div>
      <ZButton asChild size='sm'>
        <Link href={tenantDetailHref(tenant.code)}>Xem các bước</Link>
      </ZButton>
      {isSuperAdmin && canActivate && <ActivateButton tenant={tenant} />}
    </ZCard>
  );
}

// What is left before the tenant works: every step on the overview, a summary elsewhere
export function SetupChecklist({ tenant, full }: { tenant: TenantDto; full: boolean }) {
  const { admin, can } = useCurrentAdmin();
  const canView = can(Capability.VIEW_CONNECTION, tenant.id);
  const query = useTenantConnection(tenant.id, canView);
  if (!admin) return null;
  if (!canView) return <ZNote>Zentrix đang cài đặt sàn này, một số số liệu chưa có.</ZNote>;
  if (query.data) {
    const View = full ? SetupSteps : SetupSummary;
    return <View tenant={tenant} connection={query.data} />;
  }
  if (!full) return null;
  if (!query.error) return <DetailSkeleton />;
  return <LoadErrorCard title='Không đọc được các bước cài đặt' query={query} />;
}
