import { ZButton, ZPill, ZTd } from '@/components/zentrix/primitives';
import { formatDecimal } from '@/lib/decimal';
import { formatReportTime } from '@/lib/report-day';
import { DEFAULT_SYMBOL } from '../api/types';
import { RATE_SOURCE_META, symbolLabel } from '../constants';
import { averagePerLot, isZero, RateSource, type FeeRow } from '../lib/rates';

const EMPTY = '—';
const FREE_META = { label: 'Miễn phí', tone: 'info' } as const;

function SourcePill({ row }: { row: FeeRow }) {
  const free = row.usdPerLot !== undefined && isZero(row.usdPerLot);
  // The name of the default row already says where its rate comes from
  if (row.symbol === DEFAULT_SYMBOL && row.source === RateSource.OWN && !free) return null;
  const meta = free && row.source === RateSource.OWN ? FREE_META : RATE_SOURCE_META[row.source];
  return <ZPill tone={meta.tone}>{meta.label}</ZPill>;
}

interface FeeRateRowProps {
  row: FeeRow;
  onSet: (symbol: string) => void;
  onRemove: (symbol: string) => void;
}

export function FeeRateRow({ row, onSet, onRemove }: FeeRateRowProps) {
  const { symbol, usdPerLot, traded, from } = row;
  const isDefault = symbol === DEFAULT_SYMBOL;
  const own = row.source === RateSource.OWN;
  const name = symbolLabel(symbol);
  const average = traded && averagePerLot(traded);
  return (
    <tr>
      <ZTd slot='title' className='whitespace-normal'>
        <span className='flex flex-wrap items-center gap-x-2 gap-y-1'>
          <span className='font-semibold break-all'>{name}</span>
          <SourcePill row={row} />
        </span>
        {isDefault && (
          <span className='text-z-muted block text-[11px]'>Cho mọi symbol chưa có mức riêng</span>
        )}
      </ZTd>
      <ZTd slot='value' align='right' className='font-bold'>
        {usdPerLot === undefined ? EMPTY : formatDecimal(usdPerLot)}
        <span className='text-z-muted ml-1 text-[11px] font-normal min-[760px]:hidden'>
          USD/lot
        </span>
      </ZTd>
      <ZTd slot={isDefault ? 'hidden' : 'full'} label='Lot 30 ngày' align='right'>
        {traded ? formatDecimal(traded.lots) : isDefault ? '' : 'Không có lệnh'}
      </ZTd>
      <ZTd slot={average ? 'full' : 'hidden'} label='Sàn trả TB mỗi lot' align='right'>
        {average ? formatDecimal(average) : isDefault ? '' : EMPTY}
      </ZTd>
      <ZTd slot={from ? 'full' : 'hidden'} label='Áp dụng từ' className='text-z-muted text-[12px]'>
        {from && formatReportTime(from)}
      </ZTd>
      <ZTd slot='full' align='right'>
        <span className='flex justify-end gap-2'>
          {own && (
            <ZButton size='sm' aria-label={`Bỏ mức phí ${name}`} onClick={() => onRemove(symbol)}>
              {isDefault ? 'Bỏ mức' : 'Bỏ mức riêng'}
            </ZButton>
          )}
          <ZButton
            size='sm'
            aria-label={`${own ? 'Sửa' : 'Đặt'} mức phí ${name}`}
            onClick={() => onSet(symbol)}
          >
            {own ? 'Sửa' : isDefault ? 'Đặt mức' : 'Đặt mức riêng'}
          </ZButton>
        </span>
      </ZTd>
    </tr>
  );
}
