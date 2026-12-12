import { MOCK_FLAGS } from './mock';
import { FeatureFlagDto } from './types';

// No feature flag API in the backend yet; resolves the sample catalog
export const flagService = {
  async list(): Promise<FeatureFlagDto[]> {
    return MOCK_FLAGS;
  }
};
