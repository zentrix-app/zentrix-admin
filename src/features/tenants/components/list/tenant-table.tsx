import Link from 'next/link';
import { ZHealth, ZTable, ZTd, ZTenantMark, ZTh, zCardHit } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import type { TenantDto } from '../../api/types';
import { COMMISSION_30D_LABEL } from '../../constants';
import { f0Names } from '../../utils/format';
import { tenantDetailHref } from '../../routes';
import { TenantStatusHealth } from '../shared/tenant-status';

function TenantRow({ tenant }: { tenant: TenantDto }) {
  return (
    <tr>
      <ZTd slot='title'>
        <Link
          href={tenantDetailHref(tenant.code)}
          className={cn('text-z-fg flex items-center gap-3', zCardHit)}
        >
          <ZTenantMark initial={tenant.initial} tone={tenant.markTone} />
          <span>
            <span className='block font-semibold'>{tenant.name}</span>
            <span className='text-z-muted font-mono text-[11.5px]'>{tenant.code}</span>
          </span>
        </Link>
      </ZTd>
      <ZTd slot='value'>
        <TenantStatusHealth status={tenant.status} />
      </ZTd>
      <ZTd slot='hidden' className='text-z-text2 text-[12px]'>
        {f0Names(tenant)}
      </ZTd>
      <ZTd slot='end' label='Thành viên' align='right'>
        {tenant.memberCount}
      </ZTd>
      <ZTd slot='start' label={COMMISSION_30D_LABEL} align='right' className='font-semibold'>
        {formatAmount(tenant.commission30dUsd)}
      </ZTd>
      <ZTd slot='start' label='SSO'>
        <ZHealth level={tenant.sso.level}>{tenant.sso.label}</ZHealth>
      </ZTd>
      <ZTd slot='end' label='Webhook'>
        <ZHealth level={tenant.webhook.level}>{tenant.webhook.label}</ZHealth>
      </ZTd>
      <ZTd slot='full' label='Sao kê'>
        <ZHealth level={tenant.statement.level}>{tenant.statement.label}</ZHealth>
      </ZTd>
    </tr>
  );
}

export function TenantTable({ tenants }: { tenants: TenantDto[] }) {
  return (
    <ZTable cards>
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
