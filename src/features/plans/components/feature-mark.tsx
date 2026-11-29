import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

// Canvas `.chk.y` tile for an included feature, muted dash otherwise
export function FeatureMark({ on, className }: { on: boolean; className?: string }) {
  if (!on) {
    return (
      <span className={cn('text-z-muted inline-flex w-5 justify-center', className)}>
        <span aria-hidden='true'>—</span>
        <span className='sr-only'>Không</span>
      </span>
    );
  }
  return (
    <span
      className={cn(
        'bg-z-up-soft text-z-up inline-flex size-5 shrink-0 items-center justify-center rounded-md',
        className
      )}
    >
      <Icons.check className='size-3' strokeWidth={2.5} aria-hidden='true' />
      <span className='sr-only'>Có</span>
    </span>
  );
}
