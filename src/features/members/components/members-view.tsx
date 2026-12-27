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

// The table needs ~830px (7 cols) or ~980px (with "Sàn"): 8/4 split only where that fits
const LAYOUT = {
  scoped: {
    table: 'col-span-12 min-[1600px]:col-span-8',
    side: 'col-span-12 min-[1600px]:col-span-4'
  },
  all: { table: 'col-span-12', side: 'col-span-12' }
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
  const layout = LAYOUT[data.showTenant ? 'all' : 'scoped'];
  // Count only once loaded: the sidebar may have fetched tenants before this hydrates
  const eyebrow =
    data.isLoading || data.memberTotal === undefined
      ? data.scopeLabel
      : `${data.scopeLabel} · ${data.memberTotal} thành viên`;
  const note = data.truncated ? ' · danh sách bị giới hạn, dùng ô tìm kiếm để thu hẹp' : '';

  return (
    <PageContainer
      isLoading={data.isLoading}
      pageEyebrow={`${eyebrow}${note}`}
      pageTitle='Đại lý & trader'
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
        <UnownedMtCard
          query={data.unowned}
          accounts={data.accounts}
          tenantName={data.scopedTenant?.name}
          className={layout.side}
        />
      </ZGrid>
    </PageContainer>
  );
}
