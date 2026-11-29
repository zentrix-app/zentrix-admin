'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZAvatar, ZButton, ZCard, ZPill, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import { AuditLogDto, TeamMemberDto } from '../api/types';
import { AUDIT_ANCHOR, AUDIT_CATEGORY_LABEL } from '../constants';
import { useTenantNames } from '../hooks/use-tenant-names';
import { downloadAuditCsv, formatAuditTime, tenantCellLabel } from '../utils/audit-format';
import { SectionHeading } from './section-heading';

const COLUMNS = ['Lúc', 'Người', 'Thao tác', 'Sàn', 'Loại'] as const;

interface AuditLogCardProps {
  log: AuditLogDto;
  members: TeamMemberDto[];
}

export function AuditLogCard({ log, members }: AuditLogCardProps) {
  const { scope } = useTenantScope();
  const tenantNames = useTenantNames();
  const memberById = React.useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  // Platform-wide entries (no tenant) only show under "all tenants"
  const rows = React.useMemo(
    () => log.entries.filter((e) => inScope(scope, e.tenantCode ?? '')),
    [log.entries, scope]
  );
  const actorName = (id: string) => {
    const m = memberById.get(id);
    return m ? (m.name ?? m.email) : id;
  };
  const tenantName = (code?: string) => tenantCellLabel(tenantNames, code);

  return (
    <ZCard id={AUDIT_ANCHOR} aria-label='Nhật ký' className='scroll-mt-24'>
      <SectionHeading
        title='Nhật ký thao tác'
        subtitle='Mọi thay đổi về tiền và cấu hình đều được ghi lại, không xoá được'
        action={
          <ZButton
            size='sm'
            disabled={!rows.length}
            onClick={() => downloadAuditCsv(rows, actorName, tenantName)}
          >
            <Icons.download aria-hidden='true' /> Xuất
          </ZButton>
        }
      />
      <ZTable wrapperClassName='mt-3'>
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <ZTh key={col}>{col}</ZTh>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const actor = memberById.get(r.actorId);
            return (
              <tr key={r.id}>
                <ZTd className='num text-z-muted text-[11px]'>
                  <time dateTime={r.at}>{formatAuditTime(r.at, log.asOf)}</time>
                </ZTd>
                <ZTd>
                  <span className='flex items-center gap-2'>
                    {actor && (
                      <ZAvatar
                        initials={actor.initials}
                        tone={actor.avatarTone}
                        size='sm'
                        className='size-6 text-[10px]'
                      />
                    )}
                    <span className='text-[12px]'>{actorName(r.actorId)}</span>
                  </span>
                </ZTd>
                <ZTd className='text-[12px]'>{r.action}</ZTd>
                <ZTd className='text-z-text2 text-[12px]'>{tenantName(r.tenantCode)}</ZTd>
                <ZTd>
                  <ZPill className='h-5 text-[11px]'>{AUDIT_CATEGORY_LABEL[r.category]}</ZPill>
                </ZTd>
              </tr>
            );
          })}
        </tbody>
      </ZTable>
      {!rows.length && (
        <p className='text-z-muted m-0 px-6 py-10 text-center text-[12px]'>
          Chưa có thao tác nào trong phạm vi sàn đang chọn.
        </p>
      )}
    </ZCard>
  );
}
