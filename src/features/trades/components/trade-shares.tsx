import { ZKv } from '@/components/zentrix/primitives';
import { r1Text, r2Text } from '@/features/agents/utils';
import { formatDecimal, subtractDecimal, toMicro, ZERO_MICRO } from '@/lib/decimal';
import type { TradeDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { splitGapNote } from '../lib/trade-state';

// Who got how much of a trade, at the rates of its close time
export function TradeShares({ trade }: { trade: TradeDto }) {
  const { shares, r1Pct, r2Pct } = trade;
  if (!shares?.length) return null;
  const gap = splitGapNote(trade);
  return (
    <section aria-label='Hoa hồng chia cho ai' className='text-[12px]'>
      <h3 className='m-0 mb-1 text-[13px] font-semibold'>Chia cho ai ({MONEY_UNIT})</h3>
      {shares.map((s) => (
        <ZKv
          key={s.tenantUserId}
          label={`${s.role} · ${s.name}`}
          value={
            <span className='block text-right'>
              {formatDecimal(subtractDecimal(s.amountUsd, s.recalledUsd))}
              {toMicro(s.recalledUsd) !== ZERO_MICRO && (
                <span className='text-z-muted block text-[11px] font-normal'>
                  đã trừ thu hồi {formatDecimal(s.recalledUsd)} từ {formatDecimal(s.amountUsd)}
                </span>
              )}
            </span>
          }
        />
      ))}
      {r1Pct !== null && <ZKv label='R1 lúc lệnh đóng' value={r1Text(r1Pct)} />}
      {r2Pct !== null && <ZKv label='R2 lúc lệnh đóng' value={r2Text(r2Pct)} />}
      {gap && <p className='text-z-muted m-0 mt-1 text-[11px]'>{gap}</p>}
    </section>
  );
}
