import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZCardHeader, ZKv } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import type { TenantTreeCounts } from '../../api/types';
import { EMPTY_VALUE } from '../../constants';

interface TreeCardProps {
  counts: TenantTreeCounts;
  // Extra line under the hint, e.g. the sample-data marker
  footer?: React.ReactNode;
}

export function TreeCard({ counts, footer }: TreeCardProps) {
  const rows = [
    { label: 'Đại lý F1', value: counts.f1 },
    { label: 'Trader F2', value: counts.f2 },
    { label: 'Trader chưa liên kết', value: counts.unlinked }
  ];
  return (
    <ZCard aria-label='Cây đại lý' className='h-full'>
      <ZCardHeader
        title='Cây đại lý'
        action={
          <ZButton asChild size='sm'>
            <Link href={ADMIN_ROUTES.members}>
              <Icons.zUsers size={16} /> Đại lý & trader
            </Link>
          </ZButton>
        }
      />
      <ZCardBody className='gap-3 text-[13px]'>
        <div>
          {rows.map((row) => (
            <ZKv key={row.label} label={row.label} value={row.value ?? EMPTY_VALUE} />
          ))}
        </div>
        <p className='text-z-muted m-0 text-[12px]'>
          Trader chưa liên kết được tính cho F0 giữ 100% cho tới khi vào cây.
        </p>
        {footer}
      </ZCardBody>
    </ZCard>
  );
}
