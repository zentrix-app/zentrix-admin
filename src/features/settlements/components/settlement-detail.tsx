import { ZDetailActions } from '@/components/zentrix/detail-pane';
import { ZCard, ZCardBody, ZKv, ZPill, zText } from '@/components/zentrix/primitives';
import { RoleSplit } from '@/components/zentrix/role-split';
import type { ExplorerChain } from '@/features/payout/components/tx-hash-link';
import { formatDecimal } from '@/lib/decimal';
import { sharesTotal } from '@/lib/role-shares';
import { formatReportDay, formatReportTime } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { SettlementSource, SettlementStatus, type SettlementDto } from '../api/types';
import { MONEY_UNIT, SETTLEMENT_SOURCE_LABEL, settlementMeta } from '../constants';
import { isPositive, surplusOf } from '../lib/money';
import { periodEnd } from '../lib/period';
import { releaseNote } from '../lib/release-note';
import { SettlementActions } from './settlement-actions';
import { SettlementFee } from './settlement-fee';
import { SettlementPayments } from './settlement-payments';

// Who the broker's money goes to, and what reaches the members' wallets
function Shares({ settlement: s }: { settlement: SettlementDto }) {
  if (!s.shares) return null;
  const note = releaseNote(s);
  return (
    <section aria-label='Tiền của kỳ chia cho ai' className='text-[12px]'>
      <h3 className='m-0 mb-2 text-[13px] font-semibold'>
        {formatDecimal(sharesTotal(s.shares))} {MONEY_UNIT} chia cho ai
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
  explorer?: ExplorerChain;
}

export function SettlementDetail(props: SettlementDetailProps) {
  const { settlement: s, tenantName, canManage, explorer } = props;
  const meta = settlementMeta(s);
  const end = periodEnd(s);
  const surplus = surplusOf(s);
  return (
    <ZCard span={4} aria-label={`Kỳ đến ${end}`} className='self-start'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
        <div className='min-w-0'>
          <h2 className='m-0 text-[15px] font-semibold'>Kỳ đến {end}</h2>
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
          <ZKv label='Cách tạo' value={SETTLEMENT_SOURCE_LABEL[s.source]} />
          {s.source === SettlementSource.REALTIME && (
            <ZKv label='Chốt lúc (giờ Việt Nam)' value={formatReportTime(s.cutoff)} />
          )}
          <ZKv label='Tổng phải trả' value={formatDecimal(s.expectedUsd)} />
          <SettlementFee settlement={s} />
          <ZKv label='Đã trả' value={formatDecimal(s.paidUsd)} />
          {isPositive(s.carriedUsd) && (
            <ZKv label='Trừ tiền dư kỳ trước' value={formatDecimal(s.carriedUsd)} />
          )}
          {surplus && <ZKv label='Trả dư, trừ vào kỳ sau' value={formatDecimal(surplus)} />}
          <ZKv label='Lệnh' value={s.tradeCount} />
          <ZKv label='Thu hồi' value={s.clawbackCount} />
          {s.releasedAt && <ZKv label='Giải ngân ngày' value={formatReportDay(s.releasedAt)} />}
        </div>
        <Shares settlement={s} />
        {s.note && <p className='text-z-text2 m-0 text-[12px] break-words'>Ghi chú: {s.note}</p>}
        <SettlementPayments settlement={s} canManage={canManage} explorer={explorer} />
        <ZDetailActions>
          {canManage && <SettlementActions settlement={s} tenantName={tenantName} />}
        </ZDetailActions>
      </ZCardBody>
    </ZCard>
  );
}
