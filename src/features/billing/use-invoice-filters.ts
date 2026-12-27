'use client';

import * as React from 'react';
import type { TenantDto } from '@/features/tenants/api/types';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import type { InvoiceDto } from './api/types';
import { INVOICE_STATUS_FILTERS, InvoiceStatusFilter, STATUS_ALL } from './constants';

export interface InvoiceFilters {
  scope: string;
  setScope: (scope: string) => void;
  status: InvoiceStatusFilter;
  setStatus: (status: InvoiceStatusFilter) => void;
  query: string;
  setQuery: (query: string) => void;
  counts: Map<InvoiceStatusFilter, number>;
  // Invoices that pass every filter
  visible: InvoiceDto[];
}

// Status + search filtering on top of the shared tenant scope
export function useInvoiceFilters(
  invoices: InvoiceDto[],
  tenantByCode: Map<string, TenantDto>,
  initialStatus: InvoiceStatusFilter = STATUS_ALL
): InvoiceFilters {
  const { scope, setScope } = useTenantScope();
  const [status, setStatus] = React.useState<InvoiceStatusFilter>(initialStatus);
  const [query, setQuery] = React.useState('');

  const scoped = React.useMemo(
    () => invoices.filter((i) => inScope(scope, i.tenantCode)),
    [invoices, scope]
  );

  const counts = React.useMemo(() => {
    const map = new Map<InvoiceStatusFilter, number>(INVOICE_STATUS_FILTERS.map((s) => [s, 0]));
    map.set(STATUS_ALL, scoped.length);
    for (const i of scoped) map.set(i.status, (map.get(i.status) ?? 0) + 1);
    return map;
  }, [scoped]);

  const visible = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return scoped.filter((i) => {
      if (status !== STATUS_ALL && i.status !== status) return false;
      if (!needle) return true;
      const name = tenantByCode.get(i.tenantCode)?.name ?? i.tenantCode;
      return `${i.number} ${name} ${i.tenantCode}`.toLowerCase().includes(needle);
    });
  }, [scoped, status, query, tenantByCode]);

  return { scope, setScope, status, setStatus, query, setQuery, counts, visible };
}
