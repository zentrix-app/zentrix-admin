import { Icons } from '@/components/icons';
import { ZNote } from '@/components/zentrix/primitives';
import type { BlockRangeDto } from '../api/types';
import { blockCount } from '../lib/block-ranges';

const formatBlock = (block: number) => block.toLocaleString('en-US');
const formatRange = ({ from, to }: BlockRangeDto) => `${formatBlock(from)}–${formatBlock(to)}`;

// Says which blocks were not read, so an empty list is not taken as "no events"
export function VaultMissingNote({ ranges }: { ranges: BlockRangeDto[] }) {
  if (ranges.length === 0) return null;
  return (
    <ZNote
      role='status'
      className='border-z-warn-soft bg-z-warn-soft text-z-warn-text mx-6 mb-2 items-start max-[760px]:mx-4'
    >
      <Icons.alertCircle className='mt-0.5 size-4 shrink-0' aria-hidden='true' />
      <span className='min-w-0 flex-1'>
        Chưa đọc được {formatBlock(blockCount(ranges))} block nên danh sách dưới đây có thể thiếu sự
        kiện. Hệ thống sẽ tự đọc lại ở lần làm mới sau. Phần còn thiếu:{' '}
        <span className='font-mono text-[11px]'>{ranges.map(formatRange).join(', ')}</span>
      </span>
    </ZNote>
  );
}
