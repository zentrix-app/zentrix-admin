'use client';

import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZCard, ZCardHeader, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { ZFilterSelect } from '@/components/zentrix/z-filter-select';
import { ZPager } from '@/components/zentrix/z-pager';
import type { ExplorerChain } from '@/features/payout/components/tx-hash-link';
import { useScopedPage } from '@/features/tenants/hooks/use-scoped-page';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { hasFailed } from '@/lib/query-group';
import { usePlatformLedger } from '../api/queries';
import { PlatformLedgerType } from '../api/types';
import { BROKER_LEDGER_TYPES, LEDGER_TYPE_META } from '../constants';
import { PlatformLedgerRow } from './platform-ledger-row';

const COLUMNS = 6;

// Every change of the balance; the broker comes from the sidebar like on the other pages
export function PlatformLedgerCard({ explorer }: { explorer?: ExplorerChain }) {
  const { scope, tenant, tenantName, scopeKnown } = useScopedTenant();
  const [picked, setPicked] = React.useState<PlatformLedgerType>();
  const [page, setPage] = useScopedPage(scope);
  const types = tenant ? BROKER_LEDGER_TYPES : Object.values(PlatformLedgerType);
  const type = picked && types.includes(picked) ? picked : undefined;
  const list = usePlatformLedger({ tenantId: tenant?.id, type, page, enabled: scopeKnown });
  const { data } = list;
  if (hasFailed(list)) return <LoadErrorCard title='Không tải được sổ cái' query={list} />;
  if (!data) return <Skeleton className='h-64 w-full rounded-[20px]' />;

  return (
    <ZCard aria-label='Sổ cái ví Zentrix'>
      <ZCardHeader
        title='Sổ cái'
        subtitle={
          tenant
            ? `Chỉ ${tenant.name}. Lần chuyển không thuộc riêng sàn nào nên không hiện; số dư sau là của cả ví.`
            : 'Mọi thay đổi của số dư, mới nhất trước. Giờ Việt Nam.'
        }
        action={
          <ZFilterSelect
            ariaLabel='Lọc loại thay đổi'
            className='w-[210px]'
            anyLabel='Mọi loại'
            value={type}
            onValueChange={(next) => {
              setPicked(next);
              setPage(1);
            }}
            options={types.map((t) => ({ value: t, label: LEDGER_TYPE_META[t].label }))}
          />
        }
      />
      <ZTable cards wrapperClassName='mt-3' aria-busy={list.isPlaceholderData || undefined}>
        <thead>
          <tr>
            <ZTh>Loại</ZTh>
            <ZTh>Thời gian</ZTh>
            <ZTh>Sàn</ZTh>
            <ZTh>Tham chiếu</ZTh>
            <ZTh align='right'>Thay đổi (USD)</ZTh>
            <ZTh align='right'>Số dư sau</ZTh>
          </tr>
        </thead>
        <tbody>
          {data.items.length === 0 && (
            <tr>
              <ZTd
                slot='full'
                colSpan={COLUMNS}
                className='text-z-muted py-10 text-center text-[13px]'
              >
                Chưa có thay đổi nào.
              </ZTd>
            </tr>
          )}
          {data.items.map((e) => (
            <PlatformLedgerRow
              key={e.seq}
              entry={e}
              tenantName={e.tenantCode && tenantName(e.tenantCode)}
              explorer={explorer}
            />
          ))}
        </tbody>
      </ZTable>
      <ZPager
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        noun='dòng'
        disabled={list.isPlaceholderData}
        onPageChange={setPage}
      />
    </ZCard>
  );
}
