import { platformApi } from '@/lib/services/platform.service';
import { toFeatureFlag } from './mapper';
import type { FeatureFlagDto } from './types';

export const flagService = {
  async list(): Promise<FeatureFlagDto[]> {
    return ((await platformApi.featureFlags()) ?? []).map(toFeatureFlag);
  },

  setGlobal: (input: { key: string; enabled: boolean }) =>
    platformApi.setFlag(input.key, input.enabled),

  // Following the global value again removes the override row
  setTenant: ({ key, tenantId, off }: { key: string; tenantId: string; off: boolean }) =>
    off
      ? platformApi.setFlagOverride(key, tenantId, false)
      : platformApi.clearFlagOverride(key, tenantId)
};
