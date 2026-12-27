'use client';

import * as React from 'react';
import { ZRange } from '@/components/zentrix/range-select';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { inScope } from '@/features/tenants/tenant-scope';
import { queryGroup } from '@/lib/query-group';
import { useAgents } from './api/queries';
import { AgentDto } from './api/types';
import {
  AGENT_COLUMN_BY_KEY,
  AGENT_COLUMNS,
  AGENT_SCOPE_PREDICATE,
  AgentScopeFilter,
  AgentSortKey,
  DEFAULT_RANGE,
  DEFAULT_SORT,
  PAGE_SIZE,
  SortDir
} from './constants';
import { type AgentSort, hasComparison, matchesAgent, sortAgents } from './utils';

const EMPTY_AGENTS: AgentDto[] = [];

// Agent table state: tenant scope, range, filters, sort and "show more" paging
export function useAgentsTable() {
  const {
    scope,
    tenantsQuery,
    tenants: allTenants,
    byCode: tenantByCode,
    manyTenants: showTenant
  } = useScopedTenant();
  const [range, setRange] = React.useState<ZRange>(DEFAULT_RANGE);
  const [query, setQueryState] = React.useState('');
  const [scopeFilter, setScopeFilterState] = React.useState(AgentScopeFilter.ALL);
  // Empty means every tenant in scope
  const [tenantFilter, setTenantFilterState] = React.useState<string[]>([]);
  const [chosenSort, setSort] = React.useState<AgentSort>(DEFAULT_SORT);
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);

  const agentsQuery = useAgents(range);
  const allAgents = agentsQuery.data ?? EMPTY_AGENTS;

  const tenants = React.useMemo(
    () => allTenants.filter((t) => inScope(scope, t.code)),
    [allTenants, scope]
  );
  const scoped = React.useMemo(
    () => allAgents.filter((a) => inScope(scope, a.tenantCode)),
    [allAgents, scope]
  );
  const showChange = hasComparison(scoped);
  const columns = AGENT_COLUMNS.filter(
    ({ key }) =>
      (showTenant || key !== AgentSortKey.TENANT) && (showChange || key !== AgentSortKey.CHANGE)
  );
  // A column that is gone cannot order the table
  const sort = columns.some((c) => c.key === chosenSort.key) ? chosenSort : DEFAULT_SORT;
  // Drop picks that fell out of the sidebar scope
  const activeTenants = React.useMemo(
    () => tenantFilter.filter((code) => inScope(scope, code)),
    [tenantFilter, scope]
  );
  const rows = React.useMemo(() => {
    const filtered = scoped.filter(
      (a) =>
        (!activeTenants.length || activeTenants.includes(a.tenantCode)) &&
        AGENT_SCOPE_PREDICATE[scopeFilter](a) &&
        matchesAgent(a, query)
    );
    return sortAgents(filtered, sort);
  }, [scoped, activeTenants, scopeFilter, query, sort]);

  // Any filter change starts paging over
  const resetPaging = () => setVisibleCount(PAGE_SIZE);
  const setQuery = (value: string) => {
    setQueryState(value);
    resetPaging();
  };
  const setScopeFilter = (value: AgentScopeFilter) => {
    setScopeFilterState(value);
    resetPaging();
  };
  const setTenantFilter = (codes: string[]) => {
    setTenantFilterState(codes);
    resetPaging();
  };

  const toggleSort = (key: AgentSortKey) => {
    if (sort.key === key) {
      setSort({ key, dir: sort.dir === SortDir.DESC ? SortDir.ASC : SortDir.DESC });
      return;
    }
    const numeric = AGENT_COLUMN_BY_KEY.get(key)?.numeric ?? true;
    setSort({ key, dir: numeric ? SortDir.DESC : SortDir.ASC });
  };

  return {
    range,
    setRange,
    query,
    setQuery,
    scopeFilter,
    setScopeFilter,
    tenantFilter: activeTenants,
    setTenantFilter,
    sort,
    toggleSort,
    tenants,
    tenantByCode,
    columns,
    showTenant,
    showChange,
    scoped,
    tenantList: queryGroup([tenantsQuery]),
    agents: queryGroup([agentsQuery]),
    rows,
    visibleRows: rows.slice(0, visibleCount),
    showMore: () => setVisibleCount((n) => n + PAGE_SIZE),
    isLoading: agentsQuery.isLoading || tenantsQuery.isLoading
  };
}

export type AgentsTableState = ReturnType<typeof useAgentsTable>;
