import type { ZBarListItem } from '@/components/zentrix/primitives';
import { Dim, type DimOption, type Measure } from '@/features/analytics/api/types';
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
