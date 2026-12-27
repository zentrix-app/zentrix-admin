import Link from 'next/link';
import { ZPill, zText } from '@/components/zentrix/primitives';
import type { TenantSignal } from '../../api/types';
import { HEALTH_TONE } from '../../constants';

interface ConnectionTileProps {
  title: string;
  signal: TenantSignal;
  // Where the details of this connection are
  href?: string;
}

// One connection: name, state and one line about it
export function ConnectionTile({ title, signal, href }: ConnectionTileProps) {
  return (
    <div className='border-z-line-soft flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t py-3 first:border-t-0'>
      <div className='min-w-0'>
        <div className='text-[13px] font-semibold'>
          {href ? (
            <Link href={href} className={zText.link}>
              {title}
            </Link>
          ) : (
            title
          )}
        </div>
        {signal.hint && <div className='text-z-muted text-[11px]'>{signal.hint}</div>}
      </div>
      <ZPill tone={HEALTH_TONE[signal.level]} dot>
        {signal.headline ?? signal.label}
      </ZPill>
    </div>
  );
}
