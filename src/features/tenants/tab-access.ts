import { Capability } from '@/features/team/capabilities';
import { TenantTab } from './routes';

// Right each tab needs, because its figures come from routes the others may not call
export const TAB_CAPABILITY: Record<TenantTab, Capability> = {
  [TenantTab.OVERVIEW]: Capability.VIEW_DATA,
  [TenantTab.CONNECTIONS]: Capability.VIEW_CONNECTION,
  [TenantTab.STATEMENTS]: Capability.VIEW_DATA,
  [TenantTab.TREE]: Capability.VIEW_DATA,
  [TenantTab.FEES]: Capability.MANAGE_PLATFORM_FEE,
  [TenantTab.WALLET]: Capability.VIEW_VAULT,
  [TenantTab.DEVELOPERS]: Capability.MANAGE_TENANT,
  [TenantTab.SETTINGS]: Capability.VIEW_DATA
};
