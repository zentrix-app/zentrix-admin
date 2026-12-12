// The overview URL is the source of truth: ?view=<id> picks a preset, other params override it
import { Dim, Kpi } from '../api/types';
import { SAVED_VIEW_PARAM, SavedViewId } from '../saved-views';
import { F1Tab, isSavedViewId, type OverviewState, viewPreset } from '../view-presets';
import { type Filters, normalizeFilters } from './filters';
import { MetricsRange } from './range';

export const URL_KEY = { RANGE: 'range', FROM: 'from', TO: 'to', KPI: 'kpi', F1: 'f1' } as const;

const LIST_SEP = ',';
const isOneOf = <T extends string>(values: Record<string, T>, v: string | null): v is T =>
  !!v && (Object.values(values) as string[]).includes(v);

export interface ParsedOverview {
  viewId: SavedViewId;
  base: OverviewState;
  state: OverviewState;
}

export function parseOverview(params: URLSearchParams): ParsedOverview {
  const rawView = params.get(SAVED_VIEW_PARAM);
  const viewId = isSavedViewId(rawView) ? rawView : SavedViewId.ALL;
  const base = viewPreset(viewId);
  const range = params.get(URL_KEY.RANGE);
  const kpi = params.get(URL_KEY.KPI);
  const f1 = params.get(URL_KEY.F1);
  const filters: Filters = { ...base.filters };
  for (const dim of Object.values(Dim)) {
    const raw = params.get(dim);
    if (raw !== null) filters[dim] = raw.split(LIST_SEP).filter(Boolean);
  }
  const state: OverviewState = {
    range: isOneOf(MetricsRange, range)
      ? {
          range,
          from: params.get(URL_KEY.FROM) ?? undefined,
          to: params.get(URL_KEY.TO) ?? undefined
        }
      : base.range,
    kpi: isOneOf(Kpi, kpi) ? kpi : base.kpi,
    f1: isOneOf(F1Tab, f1) ? f1 : base.f1,
    filters: normalizeFilters(filters)
  };
  return { viewId, base, state };
}

const sameRange = (a: OverviewState['range'], b: OverviewState['range']) =>
  a.range === b.range && (a.range !== MetricsRange.CUSTOM || (a.from === b.from && a.to === b.to));

// Writes only what differs from the view preset
export function overviewHref(viewId: SavedViewId, base: OverviewState, state: OverviewState) {
  const params = new URLSearchParams();
  if (viewId !== SavedViewId.ALL) params.set(SAVED_VIEW_PARAM, viewId);
  if (!sameRange(state.range, base.range)) {
    params.set(URL_KEY.RANGE, state.range.range);
    if (state.range.range === MetricsRange.CUSTOM) {
      if (state.range.from) params.set(URL_KEY.FROM, state.range.from);
      if (state.range.to) params.set(URL_KEY.TO, state.range.to);
    }
  }
  if (state.kpi !== base.kpi) params.set(URL_KEY.KPI, state.kpi);
  if (state.f1 !== base.f1) params.set(URL_KEY.F1, state.f1);
  const next = normalizeFilters(state.filters);
  const prev = normalizeFilters(base.filters);
  for (const dim of Object.values(Dim)) {
    const a = (next[dim] ?? []).join(LIST_SEP);
    if (a !== (prev[dim] ?? []).join(LIST_SEP)) params.set(dim, a);
  }
  const qs = params.toString();
  return qs ? `/?${qs}` : '/';
}
