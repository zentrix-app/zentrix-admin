'use client';

import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZButton, ZGrid } from '@/components/zentrix/primitives';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { MemberDto } from '../api/types';
import { CSV_HEADER, memberStates } from '../constants';
import { useMembersData } from '../use-members-data';
import { downloadCsv } from '@/lib/csv';
import { MembersTable } from './members-table';
import { UnownedMtCard } from './unowned-mt-card';

const CSV_FILENAME = 'zentrix-thanh-vien.csv';

// The table needs ~760px, or ~910px with "Sàn": 8/4 split only where that fits
const LAYOUT = {
  split: {
    table: 'col-span-12 min-[1600px]:col-span-8',
    side: 'col-span-12 min-[1600px]:col-span-4'
  },
  stacked: { table: 'col-span-12', side: 'col-span-12' }
} as const;

function exportMembers(rows: MemberDto[], tenantName: (code: string) => string) {
  const data = rows.map((m) => [
    tenantName(m.tenantCode),
    m.name,
    m.email ?? '',
    m.level,
    m.uplineName ?? '',
    m.clientId ?? '',
    m.mtAccounts.join(' '),
    m.monthLots,
    m.joinedAt ?? '',
    memberStates(m)
      .map((state) => state.label)
      .join(', ')
  ]);
  downloadCsv(CSV_FILENAME, CSV_HEADER, data);
}

export function MembersView({ initialQuery }: { initialQuery?: string }) {
  const data = useMembersData(initialQuery);
  const tenantName = (code: string) => data.tenantByCode.get(code)?.name ?? code;
  // Accounts without an owner are an exception, so the card is there only for them or a failed read
  const showUnowned = !!data.unowned.error || data.accounts.length > 0;
  const layout = LAYOUT[showUnowned && !data.showTenant ? 'split' : 'stacked'];
  // Count only once loaded: the sidebar may have fetched tenants before this hydrates
  const description = [
    !data.isLoading && data.memberTotal !== undefined && `${data.memberTotal} thành viên`,
    data.truncated && 'danh sách bị giới hạn, dùng ô tìm kiếm để thu hẹp'
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <PageContainer
      isLoading={data.isLoading}
      pageTitle='Đại lý & trader'
      pageDescription={description}
      pageHeaderAction={
        <ZButton onClick={() => exportMembers(data.rows, tenantName)} disabled={!data.rows.length}>
          <Icons.zDownload /> Xuất CSV
        </ZButton>
      }
    >
      <TenantsLoadNote query={data.tenantList} />
      <ZGrid className='max-[760px]:gap-3.5'>
        {data.members.error ? (
          <LoadErrorCard
            title='Không tải được danh sách thành viên'
            query={data.members}
            className={layout.table}
          />
        ) : (
          <MembersTable
            rows={data.rows}
            query={data.query}
            onQueryChange={data.setQuery}
            filter={data.filter}
            onFilterChange={data.setFilter}
            unlinkedTotal={data.unlinkedTotal}
            showTenant={data.showTenant}
            tenantByCode={data.tenantByCode}
            className={layout.table}
          />
        )}
        {showUnowned && (
          <UnownedMtCard
            query={data.unowned}
            accounts={data.accounts}
            tenantName={data.scopedTenant?.name}
            className={layout.side}
          />
        )}
      </ZGrid>
    </PageContainer>
  );
}
