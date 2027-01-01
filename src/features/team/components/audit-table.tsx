import { ZPill, ZTable, ZTd, ZTh, zText, zTextCol } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import type { AuditEntryDto } from '../api/types';
import { auditActionLabel, auditCategoryLabel } from '../audit-labels';
import { formatAuditTime, formatChange } from '../utils/audit-format';

const COLUMNS = ['Lúc', 'Người', 'Thao tác', 'Sàn', 'Loại'] as const;

interface AuditTableProps {
  rows: AuditEntryDto[];
  tenantName: (code?: string) => string;
}

function Changes({ entry }: { entry: AuditEntryDto }) {
  if (!entry.changes.length) return null;
  return (
    <details className='mt-1'>
      <summary className='text-z-muted cursor-pointer text-[11px] pointer-coarse:py-3.5'>
        {entry.changes.length} thay đổi
      </summary>
      <ul className='text-z-text2 mt-1 mb-0 list-none p-0 text-[11px]'>
        {entry.changes.map((c) => (
          <li key={c.field} className={cn(zText.mono, 'break-all')}>
            {formatChange(c)}
          </li>
        ))}
      </ul>
    </details>
  );
}

export function AuditTable({ rows, tenantName }: AuditTableProps) {
  return (
    <ZTable wrapperClassName='mt-4'>
      <thead>
        <tr>
          {COLUMNS.map((col) => (
            <ZTh key={col}>{col}</ZTh>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <ZTd className='num text-z-muted text-[11px]'>
              <time dateTime={r.at}>{formatAuditTime(r.at)}</time>
            </ZTd>
            <ZTd className='text-[12px]'>{r.actorName}</ZTd>
            <ZTd className={cn('max-w-[420px] text-[12px] whitespace-normal', zTextCol)}>
              <span className='block font-semibold'>{auditActionLabel(r.action)}</span>
              <span className={cn(zText.mono, 'text-z-muted text-[11px] break-all')}>
                {r.target}
              </span>
              <Changes entry={r} />
            </ZTd>
            <ZTd className='text-z-text2 text-[12px]'>{tenantName(r.tenantCode)}</ZTd>
            <ZTd>
              <ZPill className='h-5 text-[11px]'>{auditCategoryLabel(r.category)}</ZPill>
            </ZTd>
          </tr>
        ))}
      </tbody>
    </ZTable>
  );
}
