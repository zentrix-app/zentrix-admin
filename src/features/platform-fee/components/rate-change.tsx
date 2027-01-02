import { Icons } from '@/components/icons';
import { ZNote } from '@/components/zentrix/primitives';
import { rateText, type EffectiveRate } from '../lib/rates';

interface RateChangeProps {
  before: EffectiveRate;
  // Undefined while the new rate is not readable yet
  after?: EffectiveRate;
}

// Old rate, new rate, and which trades each one is for
export function RateChange({ before, after }: RateChangeProps) {
  return (
    <div
      aria-live='polite'
      className='border-z-line-soft bg-z-sunken rounded-xl border px-3.5 py-3 text-[12px]'
    >
      <div className='num flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-semibold'>
        <span className='text-z-muted'>{rateText(before)}</span>
        <Icons.arrowRight className='text-z-muted size-4 shrink-0' aria-label='đổi thành' />
        <span>{after ? rateText(after) : '…'}</span>
      </div>
      <p className='text-z-text2 mt-1.5 mb-0'>
        Chỉ áp dụng cho lệnh đóng sau khi lưu. Lệnh đã đóng giữ mức cũ, kể cả khi tiền sàn về sau.
      </p>
    </div>
  );
}

// Members may get nothing when the fee is as high as what the broker pays
export function EatenUpNote({ symbols }: { symbols: string[] }) {
  if (!symbols.length) return null;
  return (
    <ZNote role='alert' className='border-z-warn-soft bg-z-warn-soft text-z-warn-text'>
      <Icons.alertCircle className='size-4 shrink-0' aria-hidden='true' />
      <span className='min-w-0 break-words'>
        Mức này bằng hoặc cao hơn số sàn trả trung bình mỗi lot của {symbols.join(', ')}. F0, F1, F2
        có thể không nhận được gì từ các lệnh đó.
      </span>
    </ZNote>
  );
}
