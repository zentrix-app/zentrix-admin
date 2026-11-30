import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

interface PanelErrorProps {
  title: string;
  detail?: string;
  onRetry?: () => void;
  retrying?: boolean;
}

// Inline failure state for a backend-backed card
export function PanelError({ title, detail, onRetry, retrying }: PanelErrorProps) {
  return (
    <div role='alert' className='flex flex-col items-start gap-2.5 text-[13px]'>
      <div className='text-z-down flex items-center gap-2 font-semibold'>
        <Icons.alertCircle size={16} className='shrink-0' aria-hidden='true' />
        {title}
      </div>
      {detail && <p className='text-z-muted m-0 text-[12px] break-all'>{detail}</p>}
      {onRetry && (
        <ZButton size='sm' onClick={onRetry} disabled={retrying}>
          <Icons.refresh className={cn('size-3.5', retrying && 'animate-spin')} /> Thử lại
        </ZButton>
      )}
    </div>
  );
}
