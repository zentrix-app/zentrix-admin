'use client';

import { notFound } from 'next/navigation';
import { ZNote } from '@/components/zentrix/primitives';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { apiErrorMessage } from '@/lib/api-error';
import { StatementStatus } from '../../api/types';
import { useTenant, useTenantStatements } from '../../api/queries';
import { TenantTab } from '../../routes';
import { TAB_CAPABILITY } from '../../tab-access';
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
  const { admin, can } = useCurrentAdmin();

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

  const tabs = Object.values(TenantTab).filter((t) => can(TAB_CAPABILITY[t], tenant.id));
  const rows = statements.data ?? [];
  const alerts = statements.data && rows.filter((s) => ATTENTION_STATEMENTS.has(s.status)).length;
  return (
    <>
      <TenantHead tenant={tenant} />
      <TenantTabs code={tenant.code} active={tab} tabs={tabs} statementAlerts={alerts} />
      {tenant.setupGaps.length > 0 && <SetupNotice tenant={tenant} />}
      {tabs.includes(tab) && (
        <TenantTabPanel tab={tab} tenant={tenant} statements={rows} statementsQuery={statements} />
      )}
      {admin && !tabs.includes(tab) && <ZNote>Tài khoản của bạn không mở được mục này.</ZNote>}
    </>
  );
}
