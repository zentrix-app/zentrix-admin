import { ZTenantMark } from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';

// Tenant mark and name for a table cell; the code stands in until the tenant list is loaded
export function TenantCell({ code, tenant }: { code: string; tenant?: TenantDto }) {
  return (
    <span className='flex items-center gap-2 text-[12px]'>
      {tenant && <ZTenantMark initial={tenant.initial} tone={tenant.markTone} />}
      {tenant?.name ?? code}
    </span>
  );
}
