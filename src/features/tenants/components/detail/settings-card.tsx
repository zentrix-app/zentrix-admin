import { Icons } from '@/components/icons';
import { ZCard, ZCardBody, ZCardHeader, ZKv } from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';
import { TENANT_STATUS_META } from '../../constants';
import { formatDate } from '../../utils/format';
import { ToastButton } from '../shared/toast-button';

export function SettingsCard({ tenant }: { tenant: TenantDto }) {
  const rows = [
    { label: 'Tên sàn', value: tenant.name },
    { label: 'Mã sàn', value: <span className='font-mono'>{tenant.code}</span> },
    { label: 'Tên miền', value: <span className='font-mono'>{tenant.domain}</span> },
    { label: 'Trạng thái', value: TENANT_STATUS_META[tenant.status].label(tenant.setupStep) },
    { label: 'Tạo lúc', value: formatDate(tenant.createdAt) }
  ];
  return (
    <ZCard aria-label='Cài đặt sàn'>
      <ZCardHeader
        title='Cài đặt sàn'
        action={
          <ToastButton size='sm' message='Sửa cài đặt sàn'>
            <Icons.edit /> Sửa
          </ToastButton>
        }
      />
      <ZCardBody className='text-[13px]'>
        {rows.map((row) => (
          <ZKv key={row.label} label={row.label} value={row.value} />
        ))}
      </ZCardBody>
    </ZCard>
  );
}
