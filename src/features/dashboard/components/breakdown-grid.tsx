'use client';

import * as React from 'react';
import { Dim, type DimOption, Kpi } from '@/features/analytics/api/types';
import { visibleOptions } from '@/features/analytics/lib/engine';
import { F1Tab } from '@/features/analytics/view-presets';
import { cn } from '@/lib/utils';
import {
  BREAKDOWN_FOOTER,
  F1_TAB,
  segOptions,
  SYMBOL_SEG,
  SymbolSeg,
  TENANT_SEG,
  TenantSeg,
  TIER_SEG,
  TierSeg
} from '../breakdown-config';
import { buildItems, buildOwnCutItems, type PanelTarget } from '../breakdown-items';
import type { OverviewModel } from '../hooks/use-overview-data';
import { agentValueLabel, kpiMeta, showsOwnCut } from '../kpi-meta';
import { BreakdownCard } from './breakdown-card';
import { GoalsCard } from './goals-card';

const EMPTY_ROWS = 'Không có dữ liệu cho bộ lọc này.';
const EMPTY_NEW_F1 = 'Không có đại lý F1 mới trong khoảng này.';

interface BreakdownGridProps {
  model: OverviewModel;
  f1: F1Tab;
  onF1Change: (tab: F1Tab) => void;
  selected: PanelTarget | null;
  onSelect: (target: PanelTarget) => void;
}

// Three columns, two under 1080px, one under 640px; one tenant alone has nothing to split
export function BreakdownGrid({ model, f1, onF1Change, selected, onSelect }: BreakdownGridProps) {
  const [tenantSeg, setTenantSeg] = React.useState(TenantSeg.COMMISSION);
  const [symbolSeg, setSymbolSeg] = React.useState(SymbolSeg.SYMBOL);
  const [tierSeg, setTierSeg] = React.useState(TierSeg.KPI);
  const { filters } = model.query;
  const manyTenants = visibleOptions(model.ds, model.query, Dim.TENANT).length > 1;
  const meta = kpiMeta(model.kpi, filters);
  const opts = { selected, onSelect };
  const isNew = f1 === F1Tab.NEW;
  // Cheap aggregates over at most a few hundred days; no memo needed
  const agentOpts = {
    ...opts,
    include: isNew ? (o: DimOption) => (o.joinedAt ?? '') >= model.win.from : undefined
  };
  const agentItems = showsOwnCut(model.kpi, filters)
    ? buildOwnCutItems(model, meta.measure, agentOpts)
    : buildItems(model, Dim.AGENT, meta.measure, agentOpts);
  const symbolItems = buildItems(model, SYMBOL_SEG[symbolSeg].dim, meta.measure, opts);
  const tierMeasure = TIER_SEG[tierSeg].measure ?? meta.measure;
  const tierItems = buildItems(model, Dim.TIER, tierMeasure, opts);

  return (
    <div className='grid grid-cols-3 gap-4 max-[1080px]:grid-cols-2 max-[640px]:grid-cols-1'>
      {manyTenants && (
        <BreakdownCard
          title='Theo sàn'
          segment={{ value: tenantSeg, options: segOptions(TENANT_SEG), onChange: setTenantSeg }}
          column='Sàn'
          valueLabel={
            tenantSeg === TenantSeg.COMMISSION
              ? kpiMeta(Kpi.COMMISSION, filters).short
              : TENANT_SEG[tenantSeg].label
          }
          openOnPhone
          items={buildItems(model, Dim.TENANT, TENANT_SEG[tenantSeg].measure, opts)}
          empty={EMPTY_ROWS}
          footer={BREAKDOWN_FOOTER.tenant}
        />
      )}
      <BreakdownCard
        title='Theo đại lý F1'
        openOnPhone={!manyTenants}
        segment={{ value: f1, options: segOptions(F1_TAB), onChange: onF1Change }}
        column='Đại lý'
        valueLabel={agentValueLabel(model.kpi, filters)}
        items={agentItems}
        empty={isNew ? EMPTY_NEW_F1 : EMPTY_ROWS}
        footer={BREAKDOWN_FOOTER.agent}
      />
      <BreakdownCard
        title='Theo cặp'
        segment={{ value: symbolSeg, options: segOptions(SYMBOL_SEG), onChange: setSymbolSeg }}
        column={SYMBOL_SEG[symbolSeg].label}
        valueLabel={meta.short}
        items={symbolItems}
        empty={EMPTY_ROWS}
        footer={BREAKDOWN_FOOTER.symbol}
      />
      <BreakdownCard
        title='Theo cấp'
        segment={{ value: tierSeg, options: segOptions(TIER_SEG), onChange: setTierSeg }}
        column='Cấp'
        valueLabel={TIER_SEG[tierSeg].measure ? TIER_SEG[tierSeg].label : meta.short}
        items={tierItems}
        empty={EMPTY_ROWS}
        footer={BREAKDOWN_FOOTER.tier}
      />
      <GoalsCard
        model={model}
        className={cn('max-[1080px]:col-span-full', manyTenants ? 'col-span-2' : 'col-span-3')}
      />
    </div>
  );
}
