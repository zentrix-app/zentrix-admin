'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZCardBody, ZIconTile } from '@/components/zentrix/primitives';
import { TenantTab, tenantDetailHref } from '../../routes';
import { useWizard } from './wizard-context';

const NEXT_STEPS = [
  'Mục Kết nối: điền SSO nếu còn thiếu, tạo khóa webhook và gửi cho sàn, khai báo địa chỉ sao kê.',
  'Mục Cài đặt sàn: kích hoạt sàn để thành viên đăng nhập được.',
  'Mục Cây & F0: F0, F1, F2 tự hiện khi sàn gửi dữ liệu tuyến, bạn không phải nhập gì.'
];

export function WizardSuccess() {
  const { draft, reset } = useWizard();
  const { name, code } = draft.info;
  return (
    <ZCard aria-label='Kết quả tạo sàn'>
      <ZCardBody className='items-center gap-4 py-12 text-center' role='status'>
        <ZIconTile tone='up' className='size-14 rounded-xl'>
          <Icons.zCheck size={28} strokeWidth={2.4} />
        </ZIconTile>
        <div>
          <h2 className='m-0 text-[22px] font-bold'>Đã tạo {name}</h2>
          <p className='text-z-muted m-0 mt-1 text-[13px]'>
            Sàn đang tạm ngưng. Việc cần làm tiếp theo:
          </p>
        </div>
        <ol className='m-0 max-w-xl list-decimal space-y-1.5 pl-5 text-left text-[13px]'>
          {NEXT_STEPS.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ol>
        <div className='flex flex-wrap justify-center gap-2.5'>
          <ZButton onClick={reset}>
            <Icons.add className='size-4' /> Thêm sàn khác
          </ZButton>
          <ZButton asChild variant='primary'>
            <Link href={tenantDetailHref(code, TenantTab.CONNECTIONS)}>Mở mục Kết nối</Link>
          </ZButton>
        </div>
      </ZCardBody>
    </ZCard>
  );
}
