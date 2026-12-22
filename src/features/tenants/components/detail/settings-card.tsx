import { ZCard, ZCardBody, ZCardHeader, ZKv } from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';
import { EMPTY_VALUE, TENANT_STATUS_META } from '../../constants';
import { formatDate } from '../../utils/format';

// Read-only: tenant settings are managed in the backend config, not from here
export function SettingsCard({ tenant }: { tenant: TenantDto }) {
  const rows = [
    { label: 'Tên sàn', value: tenant.name },
    { label: 'Mã sàn', value: <span className='font-mono'>{tenant.code}</span> },
    { label: 'Mã broker', value: <span className='font-mono'>{tenant.brokerCode}</span> },
    { label: 'Trạng thái', value: TENANT_STATUS_META[tenant.status].label },
    { label: 'Đăng nhập SSO', value: tenant.sso.label },
    { label: 'Tổng đại lý F0', value: tenant.f0?.name ?? EMPTY_VALUE },
    {
      label: 'Tài khoản MT',
      value: `${tenant.tradingAccountCount} (${tenant.unownedAccountCount} chưa có chủ)`
    },
    { label: 'Khách partner sàn báo', value: tenant.partnerClientCount },
    { label: 'Tạo lúc', value: formatDate(tenant.createdAt) }
  ];
  return (
    <ZCard aria-label='Cài đặt sàn'>
      <ZCardHeader title='Cài đặt sàn' subtitle='Chỉ xem · thay đổi qua cấu hình backend' />
      <ZCardBody className='text-[13px]'>
        {rows.map((row) => (
          <ZKv key={row.label} label={row.label} value={row.value} />
        ))}
      </ZCardBody>
    </ZCard>
  );
}
