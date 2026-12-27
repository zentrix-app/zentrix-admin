import { ZKv } from '@/components/zentrix/primitives';
import { formatDecimal, toMicro, ZERO_MICRO } from '@/lib/decimal';
import type { MemberCommissionDto } from '../api/types';

const usd = (amount: string) => `${formatDecimal(amount)} USD`;

// All-time commission and where it is now: waiting + in the wallet add up to the net total
export function MemberCommission({ commission: c }: { commission: MemberCommissionDto }) {
  const recalled = c.recalled && toMicro(c.recalled) !== ZERO_MICRO;
  return (
    <section aria-label='Hoa hồng của thành viên' className='text-[13px]'>
      <h3 className='m-0 text-[13px] font-semibold'>Hoa hồng</h3>
      <ZKv
        label='Tổng, đã trừ thu hồi'
        value={
          <span className='block text-right'>
            <span className='font-semibold'>{usd(c.net)}</span>
            {recalled && c.gross && (
              <span className='text-z-muted block text-[11px]'>
                trước thu hồi {formatDecimal(c.gross)}, thu hồi {formatDecimal(c.recalled ?? '')}
              </span>
            )}
          </span>
        }
      />
      <ZKv label='Chờ đối soát' value={usd(c.held)} className='pl-3' />
      <ZKv label='Đã vào ví' value={usd(c.released)} className='pl-3' />
      <ZKv label='Đã rút (từ tiền đã vào ví)' value={usd(c.withdrawn)} className='pl-3' />
    </section>
  );
}
