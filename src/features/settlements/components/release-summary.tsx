import { ZKv } from '@/components/zentrix/primitives';
import { RoleSplit } from '@/components/zentrix/role-split';
import { formatDecimal } from '@/lib/decimal';
import { sharesTotal } from '@/lib/role-shares';
import type { SettlementDto } from '../api/types';
import { MONEY_UNIT } from '../constants';
import { surplusOf } from '../lib/money';
import { releaseNote } from '../lib/release-note';
import { SettlementFee } from './settlement-fee';

// What an approval moves, for whom, and what stays as the broker's credit
export function ReleaseSummary({ settlement: s }: { settlement: SettlementDto }) {
  const note = releaseNote(s);
  const surplus = surplusOf(s);
  return (
    <div className='text-[12px]'>
      <ZKv
        label='Chuyển vào ví thành viên'
        value={
          <span className='font-semibold'>
            {s.release ? `${formatDecimal(s.release.amountUsd)} ${MONEY_UNIT}` : 'Chưa có số liệu'}
          </span>
        }
      />
      <SettlementFee settlement={s} />
      {surplus && (
        <ZKv label='Sàn trả dư, trừ vào kỳ sau' value={`${formatDecimal(surplus)} ${MONEY_UNIT}`} />
      )}
      {s.shares && (
        <section aria-label='Tiền của kỳ chia cho ai' className='mt-3'>
          <h3 className='m-0 mb-2 text-[12px] font-semibold'>
            {formatDecimal(sharesTotal(s.shares))} {MONEY_UNIT} của kỳ chia cho ai
          </h3>
          <RoleSplit shares={s.shares} />
        </section>
      )}
      {note && <p className='text-z-muted m-0 mt-1 text-[11px]'>{note}</p>}
    </div>
  );
}
