import { ZKv } from '@/components/zentrix/primitives';
import { formatDecimal, toMicro, ZERO_MICRO } from '@/lib/decimal';
import type { MemberCommissionDto } from '../api/types';

// All-time commission after recalls; where it is now is told by the wallet below
export function MemberCommission({ commission: c }: { commission: MemberCommissionDto }) {
  const recalled = c.recalled && toMicro(c.recalled) !== ZERO_MICRO;
  return (
    <ZKv
      label='Hoa hồng đã nhận'
      value={
        <span className='block text-right'>
          {formatDecimal(c.net)} USD
          {recalled && c.gross && (
            <span className='text-z-muted block text-[11px] font-normal'>
              đã trừ thu hồi {formatDecimal(c.recalled ?? '')} từ {formatDecimal(c.gross)}
            </span>
          )}
        </span>
      }
    />
  );
}
