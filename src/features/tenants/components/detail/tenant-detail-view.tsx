'use client';

import { notFound } from 'next/navigation';
import { apiErrorMessage } from '@/lib/api-error';
import { StatementStatus } from '../../api/types';
import { useTenant, useTenantStatements } from '../../api/queries';
import type { TenantTab } from '../../routes';
import { PanelError } from './panel-error';
import { PanelLoading } from './panel-loading';
import { SetupNotice } from './setup-notice';
import { TenantHead } from './tenant-header';
import { TenantTabPanel } from './tenant-tab-panel';
import { TenantTabs } from './tenant-tabs';

const ATTENTION_STATEMENTS = new Set([StatementStatus.PARTIAL, StatementStatus.FAILED]);

export function TenantDetailView({ code, tab }: { code: string; tab: TenantTab }) {
  const { data: tenant, error, isPending, isFetching, refetch } = useTenant(code);
  const statements = useTenantStatements(tenant?.id);

  if (isPending) return <PanelLoading label='Đang tải sàn' />;
  if (error) {
    return (
      <PanelError
        title='Không tải được sàn'
        detail={apiErrorMessage(error, 'Có lỗi khi tải dữ liệu')}
        onRetry={() => refetch()}
        retrying={isFetching}
      />
    );
  }
  if (!tenant) notFound();

  const rows = statements.data ?? [];
  const alerts = statements.data && rows.filter((s) => ATTENTION_STATEMENTS.has(s.status)).length;
  return (
    <>
      <TenantHead tenant={tenant} />
      <TenantTabs code={tenant.code} active={tab} statementAlerts={alerts} />
      {tenant.setupGaps.length > 0 && <SetupNotice tenant={tenant} />}
      <TenantTabPanel tab={tab} tenant={tenant} statements={rows} statementsQuery={statements} />
    </>
  );
}
