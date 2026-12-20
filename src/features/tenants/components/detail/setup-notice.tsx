import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZIconTile } from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';
import { ONBOARDING_STEP_COUNT } from '../../constants';
import { tenantWizardHref } from '../../routes';

export function SetupNotice({ tenant }: { tenant: TenantDto }) {
  const step = tenant.setupStep ?? 1;
  return (
    <ZCard tint className='flex-row flex-wrap items-center gap-4 px-6 py-5'>
      <ZIconTile tone='info'>
        <Icons.zSettings size={18} />
      </ZIconTile>
      <div className='min-w-0 flex-1'>
        <div className='font-semibold'>
          Sàn đang thiết lập · bước {step}/{ONBOARDING_STEP_COUNT}
        </div>
        <div className='text-z-muted text-[12px]'>
          Đại lý chưa vào được. Hoàn tất các bước kết nối rồi mở sàn trong trình thêm sàn.
        </div>
      </div>
      <ZButton asChild variant='primary' size='sm'>
        <Link href={tenantWizardHref(step, tenant.code)}>
          Tiếp tục thiết lập <Icons.zChevronRight size={14} />
        </Link>
      </ZButton>
    </ZCard>
  );
}
