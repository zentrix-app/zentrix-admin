'use client';

import * as React from 'react';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import { ALL_FILTER, TAB_ORDER } from '../constants';
import { WithdrawalTab, type WithdrawalView } from '../types';

const matchesQuery = (row: WithdrawalView, needle: string) =>
  [row.code, row.id, row.user.name, row.address, row.txHash]
    .filter(Boolean)
    .some((field) => String(field).toLowerCase().includes(needle));

export function useWithdrawalFilters(rows: WithdrawalView[], linkedId?: string) {
  const { scope } = useTenantScope();
  // Until a tab is chosen, a link to one withdrawal opens the tab that holds it
  const [firstId] = React.useState(linkedId);
  const [chosenTab, setTab] = React.useState<WithdrawalTab>();
  const linked = !chosenTab && firstId ? rows.find((row) => row.id === firstId) : undefined;
  const tab = chosenTab ?? linked?.tab ?? WithdrawalTab.REVIEW;
  const [query, setQuery] = React.useState('');
  const [tenant, setTenant] = React.useState<string>(ALL_FILTER);
  const [tier, setTier] = React.useState<string>(ALL_FILTER);

  const scoped = React.useMemo(
    () => rows.filter((row) => inScope(scope, row.tenant.code)),
    [rows, scope]
  );

  // Search, tenant and tier filters apply before tabs so tab counts follow them
  const narrowed = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return scoped.filter(
      (row) =>
        (tenant === ALL_FILTER || row.tenant.code === tenant) &&
        (tier === ALL_FILTER || row.user.tier === tier) &&
        (!needle || matchesQuery(row, needle))
    );
  }, [scoped, query, tenant, tier]);

  const counts = React.useMemo(() => {
    const result = Object.fromEntries(TAB_ORDER.map((t) => [t, 0])) as Record<
      WithdrawalTab,
      number
    >;
    narrowed.forEach((row) => {
      result[row.tab] += 1;
    });
    result[WithdrawalTab.ALL] = narrowed.length;
    return result;
  }, [narrowed]);

  const visible = React.useMemo(
    () => (tab === WithdrawalTab.ALL ? narrowed : narrowed.filter((row) => row.tab === tab)),
    [narrowed, tab]
  );

  return {
    scope,
    scoped,
    visible,
    counts,
    tab,
    setTab,
    query,
    setQuery,
    tenant,
    setTenant,
    tier,
    setTier
  };
}
