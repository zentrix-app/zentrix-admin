import type { ZBarListItem } from '@/components/zentrix/primitives';
import { Dim, type DimOption, type Measure, Tier } from '@/features/analytics/api/types';
import { breakdown } from '@/features/analytics/lib/engine';
import { EMPTY, formatMeasure, shareLabel } from './format';
import type { OverviewModel } from './hooks/use-overview-data';
import { optionLabel } from './labels';
import { RowIcon } from './components/row-icon';

export interface PanelTarget {
  dim: Dim;
  id: string;
}

interface ItemOptions {
  selected: PanelTarget | null;
  onSelect: (target: PanelTarget) => void;
  include?: (option: DimOption) => boolean;
}

// F1 rows with the agent's own commission first and the branch total it is part of behind it
export function buildOwnCutItems(
  model: OverviewModel,
  measure: Measure,
  { selected, onSelect, include }: ItemOptions
): ZBarListItem[] {
  const { ds, query, cur } = model;
  const own = { ...query, filters: { ...query.filters, [Dim.TIER]: [Tier.F1] } };
  const branches = new Map(
    breakdown(ds, query, Dim.AGENT, measure, cur).map((r) => [r.option.id, r.value])
  );
  const rows = breakdown(ds, own, Dim.AGENT, measure, cur);
  const total = rows.reduce((a, r) => a + r.value, 0);
  return rows
    .filter((r) => (branches.get(r.option.id) ?? 0) > 0 && (!include || include(r.option)))
    .map(({ option, value }) => ({
      key: option.id,
      label: optionLabel(ds, Dim.AGENT, option, query.scope),
      value,
      display: (
        <>
          {formatMeasure(value, measure)}
          <span className='text-z-muted text-[11px] font-medium'>
            {' / '}
            {formatMeasure(branches.get(option.id) ?? 0, measure)}
          </span>
        </>
      ),
      share: shareLabel(value, total),
      icon: <RowIcon dim={Dim.AGENT} option={option} />,
      selected: selected?.dim === Dim.AGENT && selected.id === option.id,
      onSelect: () => onSelect({ dim: Dim.AGENT, id: option.id })
    }));
}

// Breakdown rows as bar-list items; shares are of the full (filtered) total
export function buildItems(
  model: OverviewModel,
  dim: Dim,
  measure: Measure,
  { selected, onSelect, include }: ItemOptions
): ZBarListItem[] {
  const rows = breakdown(model.ds, model.query, dim, measure, model.cur);
  const total = rows.reduce((a, r) => a + r.value, 0);
  // Tenants always list (empty ones show "—"); other dimensions hide zero rows
  return rows
    .filter((r) => (dim === Dim.TENANT || r.value > 0) && (!include || include(r.option)))
    .map(({ option, value }) => ({
      key: option.id,
      label: optionLabel(model.ds, dim, option, model.query.scope),
      value,
      display: value > 0 ? formatMeasure(value, measure) : EMPTY,
      share: shareLabel(value, total),
      icon: <RowIcon dim={dim} option={option} />,
      selected: selected?.dim === dim && selected.id === option.id,
      onSelect: () => onSelect({ dim, id: option.id })
    }));
}
