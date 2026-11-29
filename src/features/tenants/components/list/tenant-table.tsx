import Link from 'next/link';
import { ZHealth, ZTable, ZTd, ZTenantMark, ZTh } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { TenantStatus, type TenantDto } from '../../api/types';
import { COMMISSION_30D_LABEL, EMPTY_VALUE } from '../../constants';
import { tenantDetailHref, tenantWizardHref } from '../../routes';
import { TenantStatusHealth } from '../shared/tenant-status';

// SETUP tenants continue in the onboarding wizard
function rowHref(tenant: TenantDto): string {
  return tenant.status === TenantStatus.SETUP
    ? tenantWizardHref(tenant.setupStep ?? 1, tenant.code)
    : tenantDetailHref(tenant.code);
}

function TenantRow({ tenant }: { tenant: TenantDto }) {
  return (
    <tr>
      <ZTd>
        <Link href={rowHref(tenant)} className='text-z-fg flex items-center gap-3'>
          <ZTenantMark initial={tenant.initial} tone={tenant.markTone} />
          <span>
            <span className='block font-semibold'>{tenant.name}</span>
            <span className='text-z-muted font-mono text-[11.5px]'>{tenant.domain}</span>
          </span>
        </Link>
      </ZTd>
      <ZTd>
        <TenantStatusHealth status={tenant.status} setupStep={tenant.setupStep} />
      </ZTd>
      <ZTd className='text-z-text2 text-[12px]'>{tenant.f0?.name ?? EMPTY_VALUE}</ZTd>
      <ZTd align='right'>{tenant.memberCount ?? EMPTY_VALUE}</ZTd>
      <ZTd align='right' className='font-semibold'>
        {tenant.commission30dUsd === undefined
          ? EMPTY_VALUE
          : formatAmount(tenant.commission30dUsd)}
      </ZTd>
      <ZTd>
        <ZHealth level={tenant.sso.level}>{tenant.sso.label}</ZHealth>
      </ZTd>
      <ZTd>
        <ZHealth level={tenant.webhook.level}>{tenant.webhook.label}</ZHealth>
      </ZTd>
      <ZTd>
        <ZHealth level={tenant.statement.level}>{tenant.statement.label}</ZHealth>
      </ZTd>
    </tr>
  );
}

export function TenantTable({ tenants }: { tenants: TenantDto[] }) {
  return (
    <ZTable>
      <thead>
        <tr>
          <ZTh>Sàn</ZTh>
          <ZTh>Trạng thái</ZTh>
          <ZTh>F0</ZTh>
          <ZTh align='right'>Thành viên</ZTh>
          <ZTh align='right'>{COMMISSION_30D_LABEL} (USD)</ZTh>
          <ZTh>Đăng nhập SSO</ZTh>
          <ZTh>Webhook lệnh</ZTh>
          <ZTh>Sao kê gần nhất</ZTh>
        </tr>
      </thead>
      <tbody>
        {tenants.map((t) => (
          <TenantRow key={t.id} tenant={t} />
        ))}
      </tbody>
    </ZTable>
  );
}
