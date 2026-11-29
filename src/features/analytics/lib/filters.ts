import { type AnalyticsDataset, Dim } from '../api/types';

// Selected option ids per dimension; a missing or empty list means "all"
export type Filters = Partial<Record<Dim, string[]>>;

export interface AnalyticsQuery {
  filters: Filters;
  // Sidebar tenant scope ('all' or a tenant code), applied as an implicit tenant filter
  scope: string;
}

const ALL_SCOPE = 'all';

export const activeIds = (filters: Filters, dim: Dim): string[] | undefined => {
  const ids = filters[dim];
  return ids && ids.length ? ids : undefined;
};

export const hasAnyFilter = (filters: Filters): boolean =>
  Object.values(filters).some((ids) => ids && ids.length > 0);

export function selectedTenants(ds: AnalyticsDataset, q: AnalyticsQuery): string[] {
  const ids = activeIds(q.filters, Dim.TENANT);
  return ds.tenants
    .map((t) => t.code)
    .filter((code) => (q.scope === ALL_SCOPE || q.scope === code) && (!ids || ids.includes(code)));
}

// Cities left after the country and city filters; undefined when unfiltered
export function selectedCities(ds: AnalyticsDataset, filters: Filters): string[] | undefined {
  const countries = activeIds(filters, Dim.COUNTRY);
  const cities = activeIds(filters, Dim.CITY);
  if (!countries && !cities) return undefined;
  return ds.options[Dim.CITY]
    .filter(
      (c) =>
        (!countries || countries.includes(c.parent ?? '')) && (!cities || cities.includes(c.id))
    )
    .map((c) => c.id);
}

// Restricts a dimension to one option; null when the current filter already excludes it
export function narrow(filters: Filters, dim: Dim, id: string): Filters | null {
  const ids = activeIds(filters, dim);
  if (ids && !ids.includes(id)) return null;
  return { ...filters, [dim]: [id] };
}

export function withoutDim(filters: Filters, dim: Dim): Filters {
  const next = { ...filters };
  delete next[dim];
  return next;
}

// Drops empty lists and keeps ids in a stable order for comparisons and URLs
export function normalizeFilters(filters: Filters): Filters {
  const out: Filters = {};
  for (const dim of Object.values(Dim)) {
    const ids = filters[dim];
    if (ids && ids.length) out[dim] = [...new Set(ids)].toSorted();
  }
  return out;
}
