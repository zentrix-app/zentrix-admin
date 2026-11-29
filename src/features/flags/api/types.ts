import type { PlanFeature } from '@/features/subscriptions/api/types';

export enum FlagType {
  RELEASE = 'RELEASE',
  OPS = 'OPS',
  PLAN = 'PLAN'
}

// Per-tenant override; DEFAULT follows the global / plan value
export enum FlagOverride {
  DEFAULT = 'DEFAULT',
  ON = 'ON',
  OFF = 'OFF'
}

export interface FeatureFlagDto {
  key: string;
  name: string;
  description: string;
  type: FlagType;
  // Global kill switch; for plan flags it gates the plan entitlement
  enabled: boolean;
  // Release flags only: share of tenants that get the flag, 0..100
  rolloutPct?: number;
  // Plan flags only: the entitlement this flag mirrors
  planFeature?: PlanFeature;
  // Tenant code -> explicit override (DEFAULT entries are omitted)
  overrides: Record<string, FlagOverride>;
  updatedBy: string;
  // ISO timestamp
  updatedAt: string;
}
