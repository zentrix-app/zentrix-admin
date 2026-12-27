import { zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

interface RejectedLinesProps {
  count: number;
  error?: string;
}

// Red-framed summary of what the import refused
export function RejectedLines({ count, error }: RejectedLinesProps) {
  if (count === 0 && !error) return null;
  return (
    <div className='border-z-down-soft overflow-hidden rounded-[14px] border'>
      <div className='bg-z-down-soft text-z-down-text px-3.5 py-2.5 text-[11px] font-semibold'>
        {count > 0 ? `${count} dòng bị từ chối` : 'Lỗi xử lý'}
      </div>
      {error && (
        <div className={cn(zText.mono, 'border-z-line-soft border-t px-3.5 py-2.5 text-[11px]')}>
          {error}
        </div>
      )}
    </div>
  );
}
