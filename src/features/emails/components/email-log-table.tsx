import { ZButton, ZPill, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { formatAuditTime } from '@/features/team/utils/audit-format';
import type { EmailLogDto } from '../api/types';
import { EMAIL_STATUS_META } from '../constants';

interface EmailLogTableProps {
  rows: EmailLogDto[];
  names: ReadonlyMap<string, string>;
  onResend: (row: EmailLogDto) => void;
}

function Tags({ row }: { row: EmailLogDto }) {
  const label = (row.isTest && 'Gửi thử') || (row.isResend && 'Gửi lại');
  return label ? <ZPill className='ml-1.5 h-5 text-[11px]'>{label}</ZPill> : null;
}

export function EmailLogTable({ rows, names, onResend }: EmailLogTableProps) {
  if (!rows.length) {
    return (
      <p className='text-z-muted m-0 px-6 py-10 text-center text-[13px]'>
        Chưa có email nào khớp bộ lọc.
      </p>
    );
  }
  return (
    <ZTable wrapperClassName='mt-4'>
      <thead>
        <tr>
          <ZTh>Lúc</ZTh>
          <ZTh>Người nhận</ZTh>
          <ZTh>Email</ZTh>
          <ZTh>Kết quả</ZTh>
          <ZTh align='right'>
            <span className='sr-only'>Thao tác</span>
          </ZTh>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const status = EMAIL_STATUS_META[row.status];
          return (
            <tr key={row.id}>
              <ZTd className='num text-z-muted text-[12px]'>
                <time dateTime={row.createdAt}>{formatAuditTime(row.createdAt)}</time>
              </ZTd>
              <ZTd className='text-[13px] font-semibold'>{row.recipient}</ZTd>
              <ZTd className='max-w-[380px] text-[13px] whitespace-normal'>
                <span className='font-semibold'>{names.get(row.template) ?? row.template}</span>
                <Tags row={row} />
                <span className='text-z-muted block text-[12px]'>{row.subject}</span>
              </ZTd>
              <ZTd className='max-w-[320px] text-[12px] whitespace-normal'>
                <ZPill tone={status.tone}>{status.label}</ZPill>
                {row.detail && (
                  <span className='text-z-text2 mt-1 block break-words'>{row.detail}</span>
                )}
              </ZTd>
              <ZTd align='right'>
                {row.resendable && (
                  <ZButton size='sm' onClick={() => onResend(row)}>
                    Gửi lại
                  </ZButton>
                )}
              </ZTd>
            </tr>
          );
        })}
      </tbody>
    </ZTable>
  );
}
