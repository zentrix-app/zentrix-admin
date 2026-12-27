'use client';

import * as React from 'react';
import { ZCard, ZTable, ZTh } from '@/components/zentrix/primitives';
import { TenantDto } from '@/features/tenants/api/types';
import { MemberDto } from '../api/types';
import { MemberFilter, PERIOD_LABEL } from '../constants';
import { MemberDetailSheet } from './member-detail-sheet';
import { MemberRow } from './member-row';
import { MembersToolbar } from './members-toolbar';

interface MembersTableProps {
  rows: MemberDto[];
  query: string;
  onQueryChange: (query: string) => void;
  filter: MemberFilter;
  onFilterChange: (filter: MemberFilter) => void;
  unlinkedTotal: number;
  showTenant: boolean;
  tenantByCode: Map<string, TenantDto>;
  className?: string;
}

export function MembersTable({
  rows,
  showTenant,
  tenantByCode,
  className,
  ...toolbar
}: MembersTableProps) {
  const [selected, setSelected] = React.useState<MemberDto | null>(null);
  const columnCount = showTenant ? 8 : 7;

  return (
    <ZCard aria-label='Thành viên' className={className}>
      <MembersToolbar {...toolbar} />
      <ZTable cards>
        <thead>
          <tr>
            <ZTh>Người</ZTh>
            {showTenant && <ZTh>Sàn</ZTh>}
            <ZTh>Cấp</ZTh>
            <ZTh>Cấp trên</ZTh>
            <ZTh align='right'>Lot {PERIOD_LABEL}</ZTh>
            <ZTh>Vào cây</ZTh>
            <ZTh>Trạng thái</ZTh>
            <ZTh align='right'>
              <span className='sr-only'>Thao tác</span>
            </ZTh>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <MemberRow
              key={m.id}
              member={m}
              tenant={showTenant ? tenantByCode.get(m.tenantCode) : undefined}
              onView={setSelected}
            />
          ))}
          {!rows.length && (
            <tr>
              <td
                colSpan={columnCount}
                className='text-z-muted col-span-full px-5 py-10 text-center text-[13px]'
              >
                Không tìm thấy thành viên phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </ZTable>
      <MemberDetailSheet
        // The refreshed row, so a status change shows without reopening
        member={selected && (rows.find((m) => m.id === selected.id) ?? selected)}
        tenantName={selected ? tenantByCode.get(selected.tenantCode)?.name : undefined}
        onClose={() => setSelected(null)}
      />
    </ZCard>
  );
}
