import { ZKv } from '@/components/zentrix/primitives';
import { formatMicro } from '@/lib/decimal';
import { cn } from '@/lib/utils';
import type { AdjustmentPreview } from '../lib/adjustment';

const PLACEHOLDER = '—';

interface AdjustmentSummaryProps {
  preview: AdjustmentPreview | null;
  currentLabel: string;
  currency: string;
}

// Available balance before, change and after, as the backend will compute it
export function AdjustmentSummary({ preview, currentLabel, currency }: AdjustmentSummaryProps) {
  return (
    <div
      aria-live='polite'
      className='border-z-line-soft bg-z-sunken rounded-[14px] border px-3.5 py-2 text-[13px]'
    >
      <ZKv label='Khả dụng trước' value={`${currentLabel} ${currency}`} />
      <ZKv
        label='Thay đổi'
        value={preview ? `${formatMicro(preview.change, true)} ${currency}` : PLACEHOLDER}
      />
      <ZKv
        label='Khả dụng sau'
        value={
          <b className={cn(preview?.overdraws && 'text-z-down-text')}>
            {preview ? `${formatMicro(preview.after)} ${currency}` : PLACEHOLDER}
          </b>
        }
      />
      {preview?.overdraws && (
        <p role='alert' className='text-z-down-text m-0 pb-1 text-[11px]'>
          Không trừ được: số dư Khả dụng sẽ bị âm.
        </p>
      )}
    </div>
  );
}
