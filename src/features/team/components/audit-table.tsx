import { Icons } from '@/components/icons';
import { ZTable, ZTd, ZTh, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import type { AuditEntryDto } from '../api/types';
import { auditActionLabel } from '../audit-labels';
import { formatAuditTime, formatChange } from '../utils/audit-format';

interface AuditTableProps {
  rows: AuditEntryDto[];
  tenantName: (code?: string) => string;
  showTenant: boolean;
}

// The action in one line; the id it touched and what changed open below it
function Action({ entry }: { entry: AuditEntryDto }) {
  return (
    <details className='group'>
      <summary className='flex cursor-pointer list-none items-center gap-1.5 font-semibold pointer-coarse:py-2 [&::-webkit-details-marker]:hidden'>
        <Icons.chevronRight
          className='text-z-muted size-3.5 shrink-0 transition-transform group-open:rotate-90'
          aria-hidden='true'
        />
        {auditActionLabel(entry.action)}
      </summary>
      <ul
        className={cn(
          zText.mono,
          'text-z-text2 mt-1.5 mb-0 list-none space-y-0.5 p-0 pl-5 text-[11px] break-all whitespace-normal'
        )}
      >
        <li className='text-z-muted'>{entry.target}</li>
        {entry.changes.map((c) => (
          <li key={c.field}>{formatChange(c)}</li>
        ))}
      </ul>
    </details>
  );
}

export function AuditTable({ rows, tenantName, showTenant }: AuditTableProps) {
  return (
    <ZTable cards wrapperClassName='mt-4'>
      <thead>
        <tr>
          <ZTh>Lúc</ZTh>
          <ZTh>Người</ZTh>
          <ZTh>Thao tác</ZTh>
          {showTenant && <ZTh>Sàn</ZTh>}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <ZTd slot='end' className='num text-z-muted py-2.5 align-top text-[12px]'>
              <time dateTime={r.at}>{formatAuditTime(r.at)}</time>
            </ZTd>
            <ZTd slot='start' className='py-2.5 align-top text-[12px] break-all'>
              {r.actorName}
            </ZTd>
            <ZTd
              slot='full'
              className='w-full py-2.5 align-top text-[12px] max-[760px]:row-start-1'
            >
              <Action entry={r} />
            </ZTd>
            {showTenant && (
              <ZTd slot='start' className='text-z-text2 py-2.5 align-top text-[12px]'>
                {tenantName(r.tenantCode)}
              </ZTd>
            )}
          </tr>
        ))}
      </tbody>
    </ZTable>
  );
}
