import { type AnalyticsDataset, Dim, type DimOption } from '@/features/analytics/api/types';
import { ALL_TENANTS } from '@/features/tenants/tenant-scope';

const HOME_TENANT = 'exness';

// Agents of partner tenants carry a tenant tag under the all-tenant scope: "Hoàng Gia Huy · [Sàn B]"
export function optionLabel(
  ds: AnalyticsDataset,
  dim: Dim,
  option: DimOption,
  scope: string
): string {
  if (dim !== Dim.AGENT || scope !== ALL_TENANTS || option.tenant === HOME_TENANT) {
    return option.label;
  }
  const tenant = ds.tenants.find((t) => t.code === option.tenant);
  return tenant ? `${option.label} · ${tenant.short}` : option.label;
}

export function findOption(ds: AnalyticsDataset, dim: Dim, id: string): DimOption | undefined {
  return ds.options[dim].find((o) => o.id === id);
}
