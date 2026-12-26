import { ZButton, ZTable, ZTd, ZTh, zText } from '@/components/zentrix/primitives';
import { formatAuditTime } from '@/features/team/utils/audit-format';
import { timeAgo } from '@/lib/relative-time';
import { cn } from '@/lib/utils';
import type { KycRowDto } from '../api/types';
import { countryLabel, idTypeLabel } from '../constants';

interface KycTableProps {
  rows: KycRowDto[];
  tenantName: (code: string) => string;
  onOpen: (row: KycRowDto) => void;
}

export function KycTable({ rows, tenantName, onOpen }: KycTableProps) {
  return (
    <ZTable>
      <thead>
        <tr>
          <ZTh>Thành viên</ZTh>
          <ZTh>Sàn</ZTh>
          <ZTh>Giấy tờ</ZTh>
          <ZTh>Quốc gia</ZTh>
          <ZTh>Nộp lúc</ZTh>
          <ZTh align='right'>
            <span className='sr-only'>Thao tác</span>
          </ZTh>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.tenantUserId}>
            <ZTd>
              {/* The row button scrolls out of view on phones, the name does not */}
              <button
                type='button'
                onClick={() => onOpen(row)}
                className={cn(zText.link, 'cursor-pointer')}
              >
                {row.memberName}
              </button>
              <div className='text-z-muted text-[11px]'>{row.memberEmail}</div>
            </ZTd>
            <ZTd className='text-z-text2 text-[12px]'>{tenantName(row.tenantCode)}</ZTd>
            <ZTd className='text-[13px]'>{idTypeLabel(row.idType)}</ZTd>
            <ZTd className='text-[13px]'>{countryLabel(row.country)}</ZTd>
            <ZTd>
              <div className='text-[13px]'>{timeAgo(row.submittedAt)}</div>
              <div className='text-z-muted text-[11px]'>{formatAuditTime(row.submittedAt)}</div>
            </ZTd>
            <ZTd align='right'>
              <ZButton
                size='sm'
                onClick={() => onOpen(row)}
                aria-label={`Mở hồ sơ của ${row.memberName}`}
              >
                Mở hồ sơ
              </ZButton>
            </ZTd>
          </tr>
        ))}
      </tbody>
    </ZTable>
  );
}
