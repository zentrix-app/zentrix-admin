import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardHeader, ZNote, ZTable, ZTh } from '@/components/zentrix/primitives';
import type { FeeRatesDto } from '../api/types';
import { feeRows } from '../lib/rates';
import { FeeRateRow } from './fee-rate-row';

interface FeeRatesCardProps {
  rates: FeeRatesDto;
  // Without a symbol the admin types one
  onSet: (symbol?: string) => void;
  onRemove: (symbol: string) => void;
}

export function FeeRatesCard({ rates, onSet, onRemove }: FeeRatesCardProps) {
  return (
    <ZCard aria-label='Phí Zentrix theo lot'>
      <ZCardHeader
        title='Phí Zentrix theo lot'
        subtitle='Trừ vào tiền sàn trả trước khi chia cho F0, F1, F2. Chỉ quản trị cấp cao thấy.'
        action={
          <ZButton size='sm' onClick={() => onSet()}>
            <Icons.add aria-hidden='true' /> Thêm symbol
          </ZButton>
        }
      />
      <div className='px-6 pt-3 max-[760px]:px-4'>
        <ZNote>
          <Icons.toastInfo className='text-z-info size-4 shrink-0' aria-hidden='true' />
          <span className='min-w-0'>
            Đặt <b>0</b> là miễn phí symbol đó, kể cả khi sàn có mức mặc định. <b>Bỏ mức riêng</b>{' '}
            thì symbol dùng lại mức mặc định. Thay đổi chỉ áp dụng cho lệnh đóng sau khi lưu.
          </span>
        </ZNote>
      </div>
      <ZTable cards wrapperClassName='mt-3 pb-2'>
        <thead>
          <tr>
            <ZTh>Symbol</ZTh>
            <ZTh align='right'>Phí (USD/lot)</ZTh>
            <ZTh align='right'>Lot 30 ngày</ZTh>
            <ZTh align='right'>Sàn trả TB mỗi lot</ZTh>
            <ZTh>Áp dụng từ</ZTh>
            <ZTh align='right'>
              <span className='sr-only'>Thao tác</span>
            </ZTh>
          </tr>
        </thead>
        <tbody>
          {feeRows(rates).map((row) => (
            <FeeRateRow key={row.symbol} row={row} onSet={onSet} onRemove={onRemove} />
          ))}
        </tbody>
      </ZTable>
    </ZCard>
  );
}
