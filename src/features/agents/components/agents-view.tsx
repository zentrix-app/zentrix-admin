'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeaderSlot } from '@/components/layout/header-slot';
import PageContainer from '@/components/layout/page-container';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { downloadCsv } from '@/lib/csv';
import { AgentDto } from '../api/types';
import { CSV_FILENAME, CSV_HEADER, MEMBERS_QUERY_PARAM, rangeShortLabel } from '../constants';
import { useAgentSelection } from '../use-agent-selection';
import { useAgentsTable } from '../use-agents-table';
import { tenantLabel } from '../utils';
import { AgentPanel } from './agent-panel';
import { AgentsHeader } from './agents-header';
import { AgentsTableCard } from './agents-table-card';

const toCsvRow = (a: AgentDto, tenant: string) => [
  a.name,
  tenant,
  a.traders,
  a.lots,
  a.commissionUsd,
  a.branchUsd,
  a.changePct ?? '',
  a.clawbackPct
];

export function AgentsView() {
  const router = useRouter();
  const table = useAgentsTable();
  const { selectedId, hrefFor, select, clear } = useAgentSelection();
  const tenantName = (code: string) => tenantLabel(code, table.tenantByCode.get(code)?.name);
  // Panel only for agents inside the sidebar scope
  const selected = table.scoped.find((a) => a.id === selectedId);

  // Every row matching the current filters, in table order
  const exportCsv = () =>
    downloadCsv(
      CSV_FILENAME,
      CSV_HEADER,
      table.rows.map((a) => toCsvRow(a, tenantName(a.tenantCode)))
    );

  const copyLink = async (agent: AgentDto) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${hrefFor(agent.id)}`);
      toast.success('Đã sao chép link đại lý');
    } catch {
      toast.error('Không sao chép được link');
    }
  };

  const filterMembers = (agent: AgentDto) =>
    router.push(
      `${ADMIN_ROUTES.members}?${new URLSearchParams({ [MEMBERS_QUERY_PARAM]: agent.name })}`
    );

  return (
    <>
      <PageHeaderSlot>
        <AgentsHeader table={table} onExport={exportCsv} />
      </PageHeaderSlot>
      <PageContainer isLoading={table.isLoading}>
        <TenantsLoadNote query={table.tenantList} />
        {table.agents.error ? (
          <LoadErrorCard title='Không tải được danh sách đại lý' query={table.agents} />
        ) : (
          <AgentsTableCard
            table={table}
            selectedId={selected?.id ?? null}
            hrefFor={hrefFor}
            onSelect={select}
          />
        )}
        {selected && (
          <AgentPanel
            agent={selected}
            tenantName={tenantName(selected.tenantCode)}
            periodLabel={rangeShortLabel(table.range)}
            showChange={table.showChange}
            onClose={clear}
            onFilter={() => filterMembers(selected)}
            onCopyLink={() => copyLink(selected)}
          />
        )}
      </PageContainer>
    </>
  );
}
