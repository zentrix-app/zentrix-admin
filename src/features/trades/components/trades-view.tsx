'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';
import { ZDetailPane } from '@/components/zentrix/detail-pane';
import { LoadError } from '@/components/zentrix/load-error';
import { ZCard, ZCardBody, ZGrid } from '@/components/zentrix/primitives';
import { ZPager } from '@/components/zentrix/z-pager';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedPage } from '@/features/tenants/hooks/use-scoped-page';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { useDebounced } from '@/hooks/use-debounced';
import { useCloseMissing, useDetailParam } from '@/hooks/use-detail-param';
import { useIsStacked } from '@/hooks/use-mobile';
import { hasFailed } from '@/lib/query-group';
import { useTrades } from '../api/queries';
import type { TradeFilters } from '../api/types';
import { PAGE_EYEBROW, SEARCH_DELAY_MS, TRADE_PARAM, TYPE_LABEL } from '../constants';
import { TradeDetail } from './trade-detail';
import { TradeFiltersBar } from './trade-filters';
import { TradesTable } from './trades-table';

// Every trade and clawback the brokers reported, searched and paged by the backend
export function TradesView({ initialSearch = '' }: { initialSearch?: string }) {
  const { scope, tenantsQuery, byCode, tenant, tenantName, scopeKnown } = useScopedTenant();
  const [filters, setFilters] = React.useState<TradeFilters>({ search: initialSearch });
  const [page, setPage] = useScopedPage(scope);
  const settled = useDebounced(filters, SEARCH_DELAY_MS);
  const list = useTrades(settled, tenant?.id, page, scopeKnown);
  const detail = useDetailParam(TRADE_PARAM, useIsStacked());
  const { data } = list;
  const picked = data?.items.find((t) => t.id === detail.id);
  const active = picked ?? data?.items[0];
  useCloseMissing(detail, !!data && !list.isFetching, !!picked);

  return (
    <PageContainer pageEyebrow={PAGE_EYEBROW} pageTitle='Lệnh giao dịch'>
      <TenantsLoadNote query={tenantsQuery} />
      <ZGrid>
        <ZCard span={active ? 8 : 12} aria-label='Danh sách lệnh' className='self-start'>
          <TradeFiltersBar
            value={filters}
            onChange={(next) => {
              setFilters(next);
              setPage(1);
            }}
          />
          {hasFailed(list) && (
            <ZCardBody>
              <LoadError title='Không tải được danh sách giao dịch' query={list} />
            </ZCardBody>
          )}
          {list.isLoading && <Skeleton className='m-6 h-64 rounded-xl' />}
          {data && (
            <>
              <TradesTable
                rows={data.items}
                tenants={byCode}
                activeId={active?.id}
                onActivate={detail.open}
                stale={list.isPlaceholderData}
              />
              <ZPager
                page={data.page}
                totalPages={data.totalPages}
                total={data.total}
                noun='dòng'
                disabled={list.isPlaceholderData}
                onPageChange={setPage}
              />
            </>
          )}
        </ZCard>
        {active && (
          <ZDetailPane
            open={!!picked}
            onClose={detail.close}
            title={`${TYPE_LABEL[active.type]} ${active.ticket}`}
          >
            <TradeDetail trade={active} tenantName={tenantName(active.tenantCode)} />
          </ZDetailPane>
        )}
      </ZGrid>
    </PageContainer>
  );
}
