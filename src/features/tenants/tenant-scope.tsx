'use client';

import * as React from 'react';

// 'all' means every tenant; otherwise a tenant code
export const ALL_TENANTS = 'all';

interface TenantScopeValue {
  scope: string;
  setScope: (scope: string) => void;
}

const TenantScopeContext = React.createContext<TenantScopeValue | null>(null);

export function TenantScopeProvider({ children }: { children: React.ReactNode }) {
  const [scope, setScope] = React.useState<string>(ALL_TENANTS);
  const value = React.useMemo(() => ({ scope, setScope }), [scope]);
  return <TenantScopeContext.Provider value={value}>{children}</TenantScopeContext.Provider>;
}

export function useTenantScope(): TenantScopeValue {
  const ctx = React.useContext(TenantScopeContext);
  if (!ctx) throw new Error('useTenantScope must be used inside TenantScopeProvider');
  return ctx;
}

// True when a row of the given tenant should show under the current scope
export function inScope(scope: string, tenantCode: string): boolean {
  return scope === ALL_TENANTS || scope === tenantCode;
}
