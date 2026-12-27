'use client';

import * as React from 'react';
import PageContainer, { PageShellSkeleton } from '@/components/layout/page-container';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZKpiTabs } from '@/components/zentrix/primitives';
import { useAnalyticsDataset } from '@/features/analytics/api/queries';
import type { AnalyticsDataset } from '@/features/analytics/api/types';
import type { Filters } from '@/features/analytics/lib/filters';
import { ALL_TENANTS, useTenantScope } from '@/features/tenants/tenant-scope';
import { hasFailed } from '@/lib/query-group';
import type { PanelTarget } from '../breakdown-items';
import { ALL_TENANTS_LABEL, CHART_PANEL_ID } from '../constants';
import { exportDailyCsv } from '../export-csv';
import { useChartRows, useKpiItems, useOverviewModel } from '../hooks/use-overview-data';
import { useOverviewUrl } from '../hooks/use-overview-url';
import { BreakdownGrid } from './breakdown-grid';
import { DetailPanel } from './detail-panel';
import { FilterChips } from './filter-chips';
import { OperationsSection } from './operations-section';
import { OverviewHeader } from './overview-header';
import { TrendCard } from './trend-card';

const sameTarget = (a: PanelTarget | null, b: PanelTarget) => a?.dim === b.dim && a.id === b.id;

function OverviewContent({ ds }: { ds: AnalyticsDataset }) {
  const { viewId, state, update } = useOverviewUrl();
  const { scope } = useTenantScope();
  const model = useOverviewModel(ds, state, scope);
  const kpiItems = useKpiItems(model);
  const rows = useChartRows(model);
  // Panel belongs to the saved view it was opened in
  const [opened, setOpened] = React.useState<{ view: string; target: PanelTarget } | null>(null);
  const panel = opened?.view === viewId ? opened.target : null;
  const setPanel = React.useCallback(
    (target: PanelTarget | null) => setOpened(target ? { view: viewId, target } : null),
    [viewId]
  );
  const closePanel = React.useCallback(() => setPanel(null), [setPanel]);
  const selectRow = React.useCallback(
    (target: PanelTarget) => setPanel(sameTarget(panel, target) ? null : target),
    [panel, setPanel]
  );

  const scopeLabel =
    scope === ALL_TENANTS
      ? ALL_TENANTS_LABEL
      : (ds.tenants.find((t) => t.code === scope)?.name ?? ALL_TENANTS_LABEL);
  const setFilters = (filters: Filters) => update({ filters });
  const filterBy = (target: PanelTarget) => {
    setFilters({ ...state.filters, [target.dim]: [target.id] });
    setPanel(null);
  };

  return (
    <>
      <OverviewHeader
        model={model}
        scopeLabel={scopeLabel}
        range={state.range}
        onRangeChange={(range) => update({ range })}
        onFiltersChange={setFilters}
        onExport={() => exportDailyCsv(model)}
      />
      <PageContainer>
        <OperationsSection />
        <FilterChips ds={ds} filters={state.filters} scope={scope} onChange={setFilters} />
        <ZKpiTabs
          ariaLabel='Chỉ số'
          items={kpiItems}
          value={state.kpi}
          onValueChange={(kpi) => update({ kpi }, 'replace')}
          panelId={CHART_PANEL_ID}
        />
        <TrendCard model={model} rows={rows} />
        <BreakdownGrid
          model={model}
          f1={state.f1}
          onF1Change={(f1) => update({ f1 }, 'replace')}
          selected={panel}
          onSelect={selectRow}
        />
      </PageContainer>
      <DetailPanel model={model} target={panel} onClose={closePanel} onFilter={filterBy} />
    </>
  );
}

// Platform overview: work and money at risk, then KPI tabs, daily chart, breakdowns and goals driven by the URL
export function OverviewView() {
  const dataset = useAnalyticsDataset();
  const { data } = dataset;
  if (hasFailed(dataset)) {
    return (
      <PageContainer pageTitle='Tổng quan'>
        <OperationsSection />
        <LoadErrorCard title='Không tải được số liệu tổng quan' query={dataset} />
      </PageContainer>
    );
  }
  if (!data) return <PageShellSkeleton hasEyebrow={false} hasActions={false} />;
  return <OverviewContent ds={data} />;
}
