import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZDetailActions } from '@/components/zentrix/detail-pane';
import { ZButton, ZCard, ZCardBody, ZKv, ZPill, zText } from '@/components/zentrix/primitives';
import { membersHref } from '@/features/members/constants';
import { formatDecimal } from '@/lib/decimal';
import { formatAmount } from '@/lib/format-number';
import { formatReportTime } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import type { TradeDto } from '../api/types';
import { MONEY_UNIT, TRADE_STATE_META, TYPE_LABEL, UNKNOWN_TRADER } from '../constants';
import { tradeState } from '../lib/trade-state';
import { TradeFee } from './trade-fee';
import { TradeShares } from './trade-shares';

interface TradeDetailProps {
  trade: TradeDto;
  tenantName: string;
}

export function TradeDetail({ trade: t, tenantName }: TradeDetailProps) {
  const meta = TRADE_STATE_META[tradeState(t)];
  return (
    <ZCard span={4} aria-label={`${TYPE_LABEL[t.type]} ${t.ticket}`} className='self-start'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
        <div className='min-w-0'>
          <h2 className='m-0 font-mono text-[15px] font-semibold break-all'>{t.ticket}</h2>
          <div className='text-z-muted text-[11px]'>
            {TYPE_LABEL[t.type]} · {tenantName}
          </div>
        </div>
        <ZPill tone={meta.tone}>{meta.label}</ZPill>
      </div>
      <ZCardBody className='gap-4'>
        <div>
          <div className={zText.mid}>
            {formatDecimal(t.rebateUsd)}{' '}
            <span className={cn(zText.unit, 'text-[13px]')}>{MONEY_UNIT}</span>
          </div>
          <div className='text-z-muted text-[11px]'>
            Hoa hồng sàn trả
            {t.rebateCurrency !== MONEY_UNIT &&
              ` · sàn báo ${formatDecimal(t.rebateAmount)} ${t.rebateCurrency}`}
          </div>
        </div>
        {meta.note && <p className='text-z-text2 m-0 text-[12px]'>{meta.note}</p>}
        <TradeFee trade={t} />
        <TradeShares trade={t} />
        <div className='text-[12px]'>
          <ZKv label='Người giao dịch' value={t.traderName ?? UNKNOWN_TRADER} />
          <ZKv label='Tài khoản MT' value={<span className={zText.mono}>{t.accountNumber}</span>} />
          {t.f1Name && <ZKv label='Nhánh của F1' value={t.f1Name} />}
          <ZKv label='Symbol · lot' value={`${t.symbol} · ${formatAmount(t.lots)}`} />
          <ZKv label='Đóng lệnh' value={formatReportTime(t.closeTime)} />
          <ZKv label='Zentrix nhận lúc' value={formatReportTime(t.receivedAt)} />
        </div>
        <ZDetailActions>
          {t.traderName && (
            <ZButton asChild className='w-full'>
              <Link href={membersHref(t.accountNumber)}>
                <Icons.zUsers /> Xem thành viên
              </Link>
            </ZButton>
          )}
        </ZDetailActions>
      </ZCardBody>
    </ZCard>
  );
}
