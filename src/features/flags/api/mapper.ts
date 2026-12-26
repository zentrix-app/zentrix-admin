import type { FeatureFlagRaw } from '@/lib/services/platform.types';
import type { FeatureFlagDto } from './types';

// An override that says "on" changes nothing: global off always wins and global on is already on
export const toFeatureFlag = (raw: FeatureFlagRaw): FeatureFlagDto => ({
  key: raw.key,
  name: raw.name,
  description: raw.description,
  enabled: raw.enabled,
  offTenantIds: (raw.overrides ?? []).filter((o) => !o.enabled).map((o) => o.tenant_id),
  updatedBy: raw.updated_by_email ?? undefined,
  updatedAt: raw.updated_at
});

export const isFlagOn = (flag: FeatureFlagDto, tenantId: string): boolean =>
  flag.enabled && !flag.offTenantIds.includes(tenantId);
