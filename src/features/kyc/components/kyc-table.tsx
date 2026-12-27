import { ZButton, ZTable, ZTd, ZTh, zCardHit, zText } from '@/components/zentrix/primitives';
import { formatAuditTime } from '@/features/team/utils/audit-format';
import { timeAgo } from '@/lib/relative-time';
import { cn } from '@/lib/utils';
import type { KycRowDto } from '../api/types';
import { countryLabel, idTypeLabel } from '../constants';

interface KycTableProps {
  rows: KycRowDto[];
  tenantName: (code: string) => string;
  showTenant: boolean;
  onOpen: (row: KycRowDto) => void;
}

export function KycTable({ rows, tenantName, showTenant, onOpen }: KycTableProps) {
  return (
    <ZTable cards>
      <thead>
        <tr>
          <ZTh>Thành viên</ZTh>
          {showTenant && <ZTh>Sàn</ZTh>}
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
            <ZTd slot='title'>
              {/* On phones the whole card opens the profile, so the last column is left out */}
              <button
                type='button'
                onClick={() => onOpen(row)}
                className={cn(zText.link, 'cursor-pointer text-left', zCardHit)}
              >
                {row.memberName}
              </button>
              <div className='text-z-muted text-[11px] break-all'>{row.memberEmail}</div>
            </ZTd>
            {showTenant && (
              <ZTd slot='start' className='text-z-text2 text-[12px]'>
                {tenantName(row.tenantCode)}
              </ZTd>
            )}
            <ZTd slot='end' className='text-[13px]'>
              {idTypeLabel(row.idType)}
            </ZTd>
            <ZTd slot='hidden' className='text-[13px]'>
              {countryLabel(row.country)}
            </ZTd>
            <ZTd slot='value'>
              <div className='text-[13px]'>{timeAgo(row.submittedAt)}</div>
              <div className='text-z-muted text-[11px]'>{formatAuditTime(row.submittedAt)}</div>
            </ZTd>
            <ZTd slot='hidden' align='right'>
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
