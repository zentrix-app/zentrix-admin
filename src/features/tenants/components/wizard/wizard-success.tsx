'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZIconTile } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { TenantBanner } from '../shared/tenant-banner';
import { useWizard } from './wizard-context';
import { OpenMode } from './wizard-schemas';

export function WizardSuccess() {
  const { draft, name, domain, reset } = useWizard();
  const scheduled = draft.open.mode === OpenMode.SCHEDULE;
  return (
    <ZCard aria-label='Kết quả mở sàn'>
      <ZCardBody className='items-center gap-4 py-12 text-center' role='status'>
        <ZIconTile tone='up' className='size-14 rounded-xl'>
          <Icons.zCheck size={28} strokeWidth={2.4} />
        </ZIconTile>
        <div>
          <h2 className='m-0 text-[22px] font-bold'>
            {scheduled ? `Đã hẹn giờ mở ${name}` : `${name} đã mở cho đại lý`}
          </h2>
          <p className='text-z-muted m-0 mt-1 font-mono text-[13px]'>{domain}</p>
        </div>
        <TenantBanner className='max-w-xl text-left'>
          Đây là luồng mẫu: sàn chưa được tạo trên máy chủ và dữ liệu nhập sẽ mất khi tải lại trang.
        </TenantBanner>
        <div className='flex flex-wrap justify-center gap-2.5'>
          <ZButton asChild>
            <Link href={ADMIN_ROUTES.tenants}>Về danh sách sàn</Link>
          </ZButton>
          <ZButton variant='primary' onClick={reset}>
            <Icons.add className='size-4' /> Thêm sàn khác
          </ZButton>
        </div>
      </ZCardBody>
    </ZCard>
  );
}
