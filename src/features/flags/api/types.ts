export interface FeatureFlagDto {
  key: string;
  name: string;
  description: string;
  // Off here means off for every tenant, whatever the overrides say
  enabled: boolean;
  // Tenant UUIDs the flag is switched off for while it is on globally
  offTenantIds: string[];
  // Absent until an admin first changes the flag
  updatedBy?: string;
  updatedAt: string;
}
