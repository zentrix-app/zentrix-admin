import { zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import type { RejectedLine } from '../types';

// Red-framed list of lines the import refused
export function RejectedLines({ lines }: { lines: RejectedLine[] }) {
  if (lines.length === 0) return null;
  return (
    <div className='border-z-down-soft overflow-hidden rounded-[14px] border'>
      <div className='bg-z-down-soft text-z-down-text px-3.5 py-2.5 text-[11px] font-semibold'>
        {lines.length} dòng bị từ chối
      </div>
      <ul>
        {lines.map((line) => (
          <li
            key={`${line.kind}-${line.ref}`}
            className='border-z-line-soft border-t px-3.5 py-2.5 text-[11px]'
          >
            <span className={cn(zText.mono, 'font-bold')}>
              {line.kind} · {line.ref}
            </span>
            <div className='text-z-muted'>{line.reason}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
