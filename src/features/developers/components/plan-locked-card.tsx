import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZIconTile, ZPill } from '@/components/zentrix/primitives';

interface PlanLockedCardProps {
  title: string;
  description: string;
  planName: string;
  upgradeHref: string;
}

// Disabled state for a capability the tenant's plan does not include
export function PlanLockedCard({ title, description, planName, upgradeHref }: PlanLockedCardProps) {
  return (
    <ZCard aria-label={title}>
      <ZCardBody className='flex-row flex-wrap items-center gap-4 py-6 max-[640px]:flex-col max-[640px]:items-start'>
        <ZIconTile tone='neu'>
          <Icons.lock size={18} aria-hidden='true' />
        </ZIconTile>
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2 font-semibold'>
            {title}
            <ZPill>Không có trong gói {planName}</ZPill>
          </div>
          <p className='text-z-muted m-0 mt-1 text-[13px]'>{description}</p>
        </div>
        <ZButton asChild size='sm' variant='soft'>
          <Link href={upgradeHref}>
            Nâng gói <Icons.zChevronRight size={14} aria-hidden='true' />
          </Link>
        </ZButton>
      </ZCardBody>
    </ZCard>
  );
}
