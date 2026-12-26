import { type AnalyticsDataset, Dim, type DimOption } from '@/features/analytics/api/types';
import { ALL_TENANTS } from '@/features/tenants/tenant-scope';

// Agents carry their tenant name under the all-tenant scope when there are several tenants
export function optionLabel(
  ds: AnalyticsDataset,
  dim: Dim,
  option: DimOption,
  scope: string
): string {
  if (dim !== Dim.AGENT || scope !== ALL_TENANTS || ds.tenants.length < 2) {
    return option.label;
  }
  const tenant = ds.tenants.find((t) => t.code === option.tenant);
  return tenant ? `${option.label} · ${tenant.name}` : option.label;
}

export function findOption(ds: AnalyticsDataset, dim: Dim, id: string): DimOption | undefined {
  return ds.options[dim].find((o) => o.id === id);
}
