'use client';

import * as React from 'react';
import { TenantDto } from '@/features/tenants/api/types';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { inScope } from '@/features/tenants/tenant-scope';
import { isTruncated } from '@/lib/services/fetch-all';
import { queryGroup } from '@/lib/query-group';
import { useMembers, useUnownedMtAccounts } from './api/queries';
import { MemberDto, UnownedMtAccountDto } from './api/types';
import { MEMBER_FILTER_PREDICATE, MemberFilter, matchesMember } from './constants';

const EMPTY_MEMBERS: MemberDto[] = [];
const EMPTY_ACCOUNTS: UnownedMtAccountDto[] = [];

const sumOf = (tenants: TenantDto[], pick: (t: TenantDto) => number | undefined): number =>
  tenants.reduce((acc, t) => acc + (pick(t) ?? 0), 0);

// Members, unowned MT accounts and totals narrowed to the sidebar tenant scope
export function useMembersData(initialQuery = '') {
  const {
    scope,
    tenantsQuery,
    tenants: allTenants,
    byCode: tenantByCode,
    tenant: scopedTenant,
    manyTenants
  } = useScopedTenant();
  const membersQuery = useMembers();
  const accountsQuery = useUnownedMtAccounts();
  const allMembers = membersQuery.data?.items ?? EMPTY_MEMBERS;
  const allAccounts = accountsQuery.data?.items ?? EMPTY_ACCOUNTS;

  const [query, setQuery] = React.useState(initialQuery);
  const [filter, setFilter] = React.useState<MemberFilter>(MemberFilter.ALL);

  const tenants = React.useMemo(
    () => allTenants.filter((t) => inScope(scope, t.code)),
    [allTenants, scope]
  );
  const rows = React.useMemo(
    () =>
      allMembers.filter(
        (m) =>
          inScope(scope, m.tenantCode) &&
          MEMBER_FILTER_PREDICATE[filter](m) &&
          matchesMember(m, query)
      ),
    [allMembers, scope, filter, query]
  );
  const accounts = React.useMemo(
    () => allAccounts.filter((a) => inScope(scope, a.tenantCode)),
    [allAccounts, scope]
  );

  return {
    showTenant: manyTenants,
    scopedTenant,
    // Unknown while the tenant list is missing, never zero
    memberTotal: tenantsQuery.data && sumOf(tenants, (t) => t.memberCount),
    unlinkedTotal: sumOf(tenants, (t) => t.unlinkedCount),
    tenantByCode,
    rows,
    tenantList: queryGroup([tenantsQuery]),
    members: queryGroup([membersQuery]),
    unowned: queryGroup([accountsQuery]),
    accounts,
    query,
    setQuery,
    filter,
    setFilter,
    // The page cap cut a list; counts on screen then cover only the newest rows
    truncated: isTruncated(membersQuery.data) || isTruncated(accountsQuery.data),
    isLoading: tenantsQuery.isLoading || membersQuery.isLoading || accountsQuery.isLoading
  };
}
