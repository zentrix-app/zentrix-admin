import { ZDetailActions } from '@/components/zentrix/detail-pane';
import { ZCard, ZCardBody, ZKv, ZPill, zText } from '@/components/zentrix/primitives';
import { RoleSplit } from '@/components/zentrix/role-split';
import { formatDecimal } from '@/lib/decimal';
import { formatReportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { SettlementStatus, type SettlementDto, type SettlementPaymentDto } from '../api/types';
import { MONEY_UNIT, settlementMeta } from '../constants';
import { isPositive } from '../lib/money';
import { releaseNote } from '../lib/release-note';
import { SettlementActions } from './settlement-actions';

function Payments({ payments }: { payments: SettlementPaymentDto[] }) {
  return (
    <section aria-label='Khoản sàn đã trả'>
      <h3 className='m-0 mb-1.5 text-[13px] font-semibold'>Khoản sàn đã trả</h3>
      {payments.length === 0 && <p className='text-z-muted m-0 text-[12px]'>Chưa ghi khoản nào.</p>}
      <ul className='m-0 flex list-none flex-col p-0'>
        {payments.map((p) => (
          <li
            key={p.id}
            className='border-z-line-soft flex items-baseline justify-between gap-3 border-t py-2 text-[12px] first:border-t-0'
          >
            <span className='min-w-0'>
              <span className={cn(zText.mono, 'block text-[12px] break-all')}>{p.reference}</span>
              <span className='text-z-muted block text-[11px] break-words'>
                {[formatReportDay(p.paidAt), p.note].filter(Boolean).join(' · ')}
              </span>
            </span>
            <span className='num shrink-0 font-semibold'>{formatDecimal(p.amountUsd)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Who the broker's money goes to, and what reaches the members' wallets
function Shares({ settlement: s }: { settlement: SettlementDto }) {
  if (!s.shares) return null;
  const note = releaseNote(s);
  return (
    <section aria-label='Tiền của kỳ chia cho ai' className='text-[12px]'>
      <h3 className='m-0 mb-2 text-[13px] font-semibold'>
        {formatDecimal(s.expectedUsd)} {MONEY_UNIT} chia cho ai
      </h3>
      <RoleSplit shares={s.shares} />
      {/* The note already names the amount */}
      {s.release && !note && (
        <ZKv
          label={s.status === SettlementStatus.RELEASED ? 'Đã vào ví' : 'Vào ví khi giải ngân'}
          value={formatDecimal(s.release.amountUsd)}
        />
      )}
      {note && <p className='text-z-muted m-0 text-[11px]'>{note}</p>}
    </section>
  );
}

interface SettlementDetailProps {
  settlement: SettlementDto;
  tenantName: string;
  canManage: boolean;
}

export function SettlementDetail({ settlement: s, tenantName, canManage }: SettlementDetailProps) {
  const meta = settlementMeta(s);
  const day = formatReportDay(s.lastDay);
  return (
    <ZCard span={4} aria-label={`Kỳ đến ${day}`} className='self-start'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
        <div className='min-w-0'>
          <h2 className='m-0 text-[15px] font-semibold'>Kỳ đến {day}</h2>
          <div className='text-z-muted text-[11px]'>
            {tenantName} · tạo {formatReportDay(s.createdAt)}
          </div>
        </div>
        <ZPill tone={meta.tone}>{meta.label}</ZPill>
      </div>
      <ZCardBody className='gap-4'>
        <div>
          <div className={zText.mid}>
            {formatDecimal(s.outstandingUsd)}{' '}
            <span className={cn(zText.unit, 'text-[13px]')}>{MONEY_UNIT}</span>
          </div>
          <div className='text-z-muted text-[11px]'>Sàn còn phải trả</div>
        </div>
        <div className='text-[12px]'>
          <ZKv label='Tổng phải trả' value={formatDecimal(s.expectedUsd)} />
          <ZKv label='Đã trả' value={formatDecimal(s.paidUsd)} />
          {isPositive(s.carriedUsd) && (
            <ZKv label='Trừ tiền dư kỳ trước' value={formatDecimal(s.carriedUsd)} />
          )}
          <ZKv label='Lệnh' value={s.tradeCount} />
          <ZKv label='Thu hồi' value={s.clawbackCount} />
          {s.releasedAt && <ZKv label='Giải ngân ngày' value={formatReportDay(s.releasedAt)} />}
        </div>
        <Shares settlement={s} />
        {s.note && <p className='text-z-text2 m-0 text-[12px] break-words'>Ghi chú: {s.note}</p>}
        <Payments payments={s.payments} />
        <ZDetailActions>
          {canManage && <SettlementActions settlement={s} tenantName={tenantName} />}
        </ZDetailActions>
      </ZCardBody>
    </ZCard>
  );
}
