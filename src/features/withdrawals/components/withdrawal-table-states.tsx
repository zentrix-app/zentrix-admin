import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { ZIconTile, ZTd } from '@/components/zentrix/primitives';
import { LOADING_ROW_COUNT, type EmptyCopy } from '../constants';

const LOADING_ROWS = Array.from({ length: LOADING_ROW_COUNT }, (_, i) => `loading-${i}`);

// Skeleton rows shaped like the real columns
export function WithdrawalLoadingRows({
  selectable,
  showTenant
}: {
  selectable: boolean;
  showTenant: boolean;
}) {
  return LOADING_ROWS.map((key) => (
    <tr key={key} aria-hidden='true'>
      {selectable && (
        <ZTd slot='hidden'>
          <Skeleton className='size-4 rounded' />
        </ZTd>
      )}
      <ZTd slot='title'>
        <span className='flex items-center gap-2.5'>
          <Skeleton variant='circle' className='size-7' />
          <span className='flex flex-col gap-1'>
            <Skeleton className='h-3.5 w-28' />
            <Skeleton className='h-3 w-16' />
          </span>
        </span>
      </ZTd>
      {showTenant && (
        <ZTd slot='hidden'>
          <span className='flex items-center gap-2'>
            <Skeleton className='size-7 rounded-lg' />
            <Skeleton className='h-3 w-14' />
          </span>
        </ZTd>
      )}
      <ZTd slot='value' align='right'>
        <Skeleton className='ml-auto h-3.5 w-16' />
      </ZTd>
      <ZTd slot='end'>
        <span className='flex flex-col gap-1'>
          <Skeleton className='h-3 w-20' />
          <Skeleton className='h-2.5 w-24' />
        </span>
      </ZTd>
      <ZTd slot='start'>
        <Skeleton variant='circle' className='h-6 w-32' />
      </ZTd>
    </tr>
  ));
}

export function WithdrawalEmptyRow({ copy, columns }: { copy: EmptyCopy; columns: number }) {
  return (
    <tr className='hover:[&>td]:bg-transparent'>
      <ZTd slot='full' colSpan={columns} className='py-12 whitespace-normal'>
        <div className='flex flex-col items-center gap-2 text-center'>
          <ZIconTile tone='neu'>
            <Icons.zCheck className='size-4' />
          </ZIconTile>
          <b className='text-[13px] font-semibold'>{copy.title}</b>
          <div className='text-z-muted max-w-[360px] text-[11px]'>{copy.hint}</div>
        </div>
      </ZTd>
    </tr>
  );
}
