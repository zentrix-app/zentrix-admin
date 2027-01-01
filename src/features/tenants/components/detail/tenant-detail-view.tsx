'use client';

import { notFound } from 'next/navigation';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZNote } from '@/components/zentrix/primitives';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { StatementStatus } from '../../api/types';
import { useTenant, useTenantStatements } from '../../api/queries';
import { TenantTab } from '../../routes';
import { TAB_CAPABILITY } from '../../tab-access';
import { SetupNotice } from './setup-notice';
import { TenantDetailSkeleton } from './tenant-detail-skeleton';
import { TenantHead } from './tenant-header';
import { TenantTabPanel } from './tenant-tab-panel';
import { TenantTabs } from './tenant-tabs';

const ATTENTION_STATEMENTS = new Set([StatementStatus.PARTIAL, StatementStatus.FAILED]);

export function TenantDetailView({ code, tab }: { code: string; tab: TenantTab }) {
  const query = useTenant(code);
  const tenant = query.data;
  const statements = useTenantStatements(tenant?.id);
  const { admin, can } = useCurrentAdmin();

  // A failed background refresh keeps the tenant on screen, and with it any form being filled in
  if (!tenant) {
    if (query.isPending) return <TenantDetailSkeleton />;
    if (query.error) return <LoadErrorCard title='Không tải được sàn' query={query} />;
    notFound();
  }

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
