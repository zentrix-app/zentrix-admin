import Link from 'next/link';
import { Icons } from '@/components/icons';
import {
  ZAvatar,
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZKv,
  ZPill,
  zText
} from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import type { TenantDto } from '../../api/types';
import { TenantTab, tenantDetailHref } from '../../routes';
import { formatDate } from '../../utils/format';

const KV_LABEL = 'text-[12px]';

function F0Empty({ code, hideAssign }: { code: string; hideAssign?: boolean }) {
  return (
    <div className='flex flex-1 flex-col items-start gap-3'>
      <p className='text-z-muted m-0 text-[13px]'>Sàn chưa có tổng đại lý F0.</p>
      {!hideAssign && (
        <ZButton asChild size='sm'>
          <Link href={tenantDetailHref(code, TenantTab.TREE)}>
            <Icons.zUserPlus size={16} /> Gán F0
          </Link>
        </ZButton>
      )}
    </div>
  );
}

interface F0CardProps {
  tenant: TenantDto;
  // Hide the assign link when the assign form is already on screen
  hideAssign?: boolean;
}

export function F0Card({ tenant, hideAssign }: F0CardProps) {
  const { f0 } = tenant;
  return (
    <ZCard aria-label='Tổng đại lý F0' className='h-full'>
      <ZCardHeader title='Tổng đại lý F0' action={<ZPill tone='neu'>1 sàn = 1 F0</ZPill>} />
      <ZCardBody className='gap-3.5'>
        {f0 ? (
          <>
            <div className='flex items-center gap-3'>
              <ZAvatar initials={f0.initials} tone={1} />
              <div className='min-w-0'>
                <div className='font-semibold'>{f0.name}</div>
                <div className='text-z-muted truncate text-[11px]'>{f0.email}</div>
              </div>
            </div>
            <div>
              <ZKv
                label={<span className={KV_LABEL}>Mã giới thiệu</span>}
                value={<span className={cn(zText.mono, 'font-bold')}>{f0.referralCode}</span>}
              />
              <ZKv
                label={<span className={KV_LABEL}>Mã khách bên sàn</span>}
                value={<span className={zText.mono}>{f0.brokerClientId}</span>}
              />
              <ZKv
                label={<span className={KV_LABEL}>Làm F0 từ</span>}
                value={<span className='text-[12px]'>{formatDate(f0.since)}</span>}
              />
            </div>
            <div className='text-z-muted flex gap-2 text-[11px]'>
              <Icons.zInfo size={14} className='shrink-0' />
              <span>F0 không đổi được sau khi đã có cây.</span>
            </div>
          </>
        ) : (
          <F0Empty code={tenant.code} hideAssign={hideAssign} />
        )}
      </ZCardBody>
    </ZCard>
  );
}
