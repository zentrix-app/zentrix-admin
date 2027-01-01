import { Icons } from '@/components/icons';
import { ZNote, zText } from '@/components/zentrix/primitives';
import { CopyField } from '@/features/tenants/components/shared/copy-field';
import type { TreasuryDto } from '../api/types';
import { chainLabel } from '../lib/chain';

const ADDRESS_ID = 'settlement-treasury';

// Where the broker sends USDT, and from which wallet it must come
export function TreasurySection({ treasury }: { treasury?: TreasuryDto }) {
  if (!treasury) {
    return (
      <ZNote className='border-z-warn-soft bg-z-warn-soft text-z-warn-text'>
        <Icons.alertCircle className='size-4 shrink-0' aria-hidden='true' />
        <span className='min-w-0 break-words'>
          Máy chủ chưa có địa chỉ ví nhận (SETTLEMENT_TREASURY_ADDRESS), nên không đọc được USDT sàn
          chuyển đến và chưa chọn được Realtime.
        </span>
      </ZNote>
    );
  }
  return (
    <div>
      <label htmlFor={ADDRESS_ID} className={zText.label}>
        Ví nhận USDT, gửi cho sàn
      </label>
      <CopyField
        id={ADDRESS_ID}
        value={treasury.address}
        label='địa chỉ ví nhận'
        compact
        inputClassName='text-[12px]'
      />
      <p className='text-z-muted mt-1.5 mb-0 text-[12px]'>
        Mạng <b className='text-z-fg'>{chainLabel(treasury.chainId)}</b>. Sàn phải chuyển từ ví
        riêng của mình, không rút thẳng từ sàn giao dịch như Binance: ví gửi của sàn giao dịch dùng
        chung cho nhiều người nên không biết tiền là của ai.
      </p>
    </div>
  );
}
