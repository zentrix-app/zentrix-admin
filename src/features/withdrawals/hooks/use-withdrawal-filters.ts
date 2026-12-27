'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import { ALL_FILTER, TAB_PARAM } from '../constants';
import { openingTab, tabFromLink, tabTotals } from '../lib/tabs';
import { WithdrawalTab, type WithdrawalView } from '../types';

const matchesQuery = (row: WithdrawalView, needle: string) =>
  [row.code, row.id, row.user.name, row.address, row.txHash]
    .filter(Boolean)
    .some((field) => String(field).toLowerCase().includes(needle));

// Reads window.location, so it keeps a param another call wrote in the same event
function writeTab(tab: WithdrawalTab) {
  const params = new URLSearchParams(window.location.search);
  params.set(TAB_PARAM, tab);
  window.history.replaceState(null, '', `${window.location.pathname}?${params}`);
}

// `ready` is false while the rows are not known yet
export function useWithdrawalFilters(rows: WithdrawalView[], ready: boolean, linkedId?: string) {
  const { scope } = useTenantScope();
  const [opened, setOpened] = React.useState<{ scope: string; tab: WithdrawalTab }>();
  const [query, setQuery] = React.useState('');
  const [tenant, setTenant] = React.useState<string>(ALL_FILTER);
  const [tier, setTier] = React.useState<string>(ALL_FILTER);

  const scoped = React.useMemo(
    () => rows.filter((row) => inScope(scope, row.tenant.code)),
    [rows, scope]
  );
  // Decided once per tenant scope: a queue that empties must not move the page under the admin
  if (ready && opened?.scope !== scope) setOpened({ scope, tab: openingTab(scoped, linkedId) });
  const chosenTab = tabFromLink(useSearchParams().get(TAB_PARAM));
  const tab = chosenTab ?? opened?.tab ?? WithdrawalTab.ALL;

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

  const totals = React.useMemo(() => tabTotals(narrowed), [narrowed]);

  const visible = React.useMemo(
    () => (tab === WithdrawalTab.ALL ? narrowed : narrowed.filter((row) => row.tab === tab)),
    [narrowed, tab]
  );

  return {
    scope,
    visible,
    totals,
    tab,
    setTab: writeTab,
    query,
    setQuery,
    tenant,
    setTenant,
    tier,
    setTier
  };
}
