'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';
import { ZDetailPane } from '@/components/zentrix/detail-pane';
import { LoadErrorCard, LoadErrorNote } from '@/components/zentrix/load-error';
import { ZButton, ZGrid } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedPage } from '@/features/tenants/hooks/use-scoped-page';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { useCloseMissing, useDetailParam } from '@/hooks/use-detail-param';
import { useIsStacked } from '@/hooks/use-mobile';
import { hasFailed } from '@/lib/query-group';
import { useSettlementAutomation, useSettlements } from '../api/queries';
import type { SettlementStatus } from '../api/types';
import { PAGE_EYEBROW, SETTLEMENT_PARAM } from '../constants';
import { explorerOf } from '../lib/chain';
import { periodEnd } from '../lib/period';
import { CreateSettlementDialog } from './create-settlement-dialog';
import { DepositsCard } from './deposits-card';
import { ReceivablesCard } from './receivables-card';
import { SettlementDetail } from './settlement-detail';
import { SettlementSettingsDialog } from './settlement-settings-dialog';
import { SettlementsCard } from './settlements-card';
import { SolvencyCard } from './solvency-card';

export function SettlementsView() {
  const { can } = useCurrentAdmin();
  const { scope, tenantsQuery, tenants, byCode, tenant, tenantName, scopeKnown } =
    useScopedTenant();
  const [status, setStatus] = React.useState<SettlementStatus>();
  const [page, setPage] = useScopedPage(scope);
  const detail = useDetailParam(SETTLEMENT_PARAM, useIsStacked());
  const [creating, setCreating] = React.useState<{ tenantId?: string } | null>(null);
  const [configuringId, setConfiguringId] = React.useState<string>();
  const automationQuery = useSettlementAutomation();
  const automation = automationQuery.data;
  const configuring = configuringId ? automation?.byTenant.get(configuringId) : undefined;
  const list = useSettlements({ tenantId: tenant?.id, status, page, enabled: scopeKnown });
  const { data } = list;
  const canManage = can(Capability.MANAGE_SETTLEMENT);
  const picked = data?.items.find((s) => s.id === detail.id);
  const active = picked ?? data?.items[0];
  // A new settlement is selected before the reloaded list contains it
  useCloseMissing(detail, !!data && !list.isFetching, !!picked);

  const changeStatus = (next?: SettlementStatus) => {
    setStatus(next);
    setPage(1);
  };

  return (
    <PageContainer
      pageEyebrow={PAGE_EYEBROW}
      pageTitle='Đối soát sàn'
      pageHeaderAction={
        canManage && (
          <ZButton
            variant='primary'
            disabled={!tenants.length}
            onClick={() => setCreating({ tenantId: tenant?.id })}
          >
            <Icons.add aria-hidden='true' /> Tạo kỳ đối soát
          </ZButton>
        )
      }
    >
      <TenantsLoadNote query={tenantsQuery} />
      {can(Capability.VIEW_SOLVENCY) && <SolvencyCard />}
      {hasFailed(automationQuery) && (
        <LoadErrorNote title='Không tải được cách đối soát tự động' query={automationQuery} />
      )}
      <ReceivablesCard
        scope={scope}
        tenants={byCode}
        automation={automation}
        actions={
          canManage
            ? { onCreate: (tenantId) => setCreating({ tenantId }), onConfigure: setConfiguringId }
            : undefined
        }
      />
      {automation && <DepositsCard automation={automation} canManage={canManage} />}
      {hasFailed(list) && <LoadErrorCard title='Không tải được các kỳ đối soát' query={list} />}
      {list.isLoading && <Skeleton className='h-64 w-full rounded-[20px]' />}
      {data && (
        <ZGrid>
          <SettlementsCard
            span={active ? 8 : 12}
            data={data}
            tenants={byCode}
            status={status}
            onStatusChange={changeStatus}
            activeId={active?.id}
            onActivate={detail.open}
            stale={list.isPlaceholderData}
            onPageChange={setPage}
          />
          {active && (
            <ZDetailPane
              open={!!picked}
              onClose={detail.close}
              title={`Kỳ đến ${periodEnd(active)}`}
            >
              <SettlementDetail
                key={active.id}
                settlement={active}
                tenantName={tenantName(active.tenantCode)}
                canManage={canManage}
                explorer={explorerOf(automation?.treasury?.chainId)}
              />
            </ZDetailPane>
          )}
        </ZGrid>
      )}
      {configuring && (
        <SettlementSettingsDialog
          key={configuring.tenantId}
          automation={configuring}
          treasury={automation?.treasury}
          tenantName={tenantName(configuring.tenantCode)}
          onClose={() => setConfiguringId(undefined)}
        />
      )}
      {creating && (
        <CreateSettlementDialog
          tenants={tenants}
          tenantId={creating.tenantId}
          onCreated={(created) => {
            changeStatus(undefined);
            detail.open(created.id);
          }}
          onClose={() => setCreating(null)}
        />
      )}
    </PageContainer>
  );
}
