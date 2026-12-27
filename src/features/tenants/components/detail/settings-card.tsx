import { ZCard, ZCardBody, ZCardHeader, ZKv } from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';
import { EMPTY_VALUE } from '../../constants';

interface SettingsCardProps {
  tenant: TenantDto;
  // Admins who may edit the email already see it in its form
  showBillingEmail: boolean;
}

// What the page head does not say yet
export function SettingsCard({ tenant, showBillingEmail }: SettingsCardProps) {
  const rows = [
    { label: 'Mã broker', value: <span className='font-mono'>{tenant.brokerCode}</span> },
    { label: 'Đăng nhập SSO', value: tenant.sso.label },
    { label: 'Tổng đại lý F0', value: tenant.f0?.name ?? EMPTY_VALUE },
    {
      label: 'Tài khoản MT',
      value: tenant.unownedAccountCount
        ? `${tenant.tradingAccountCount} (${tenant.unownedAccountCount} chưa có chủ)`
        : tenant.tradingAccountCount
    },
    { label: 'Khách partner sàn báo', value: tenant.partnerClientCount },
    ...(showBillingEmail
      ? [{ label: 'Email nhận hoá đơn', value: tenant.billingEmail || EMPTY_VALUE }]
      : [])
  ];
  return (
    <ZCard aria-label='Thông tin sàn'>
      <ZCardHeader title='Thông tin sàn' />
      <ZCardBody className='text-[13px]'>
        {rows.map((row) => (
          <ZKv key={row.label} label={row.label} value={row.value} />
        ))}
      </ZCardBody>
    </ZCard>
  );
}
