'use client';

import { toast } from 'sonner';
import { ZHealth, ZSegmented, ZTenantMark } from '@/components/zentrix/primitives';
import { useTenants } from '@/features/tenants/api/queries';
import { HealthLevel } from '@/features/tenants/api/types';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { apiErrorMessage } from '@/lib/api-error';
import { hasFailed } from '@/lib/query-group';
import { isFlagOn } from '../api/mapper';
import { useSetTenantFlag } from '../api/queries';
import type { FeatureFlagDto } from '../api/types';
import { TENANT_CHOICE_OPTIONS, TenantFlagChoice } from '../constants';

interface FlagTenantListProps {
  flag: FeatureFlagDto;
  canEdit: boolean;
}

// Per-tenant switch-off list for one flag
export function FlagTenantList({ flag, canEdit }: FlagTenantListProps) {
  const tenantsQuery = useTenants();
  const { data: tenants = [], isLoading } = tenantsQuery;
  const setTenant = useSetTenantFlag();

  const change = async (tenantId: string, name: string, choice: TenantFlagChoice) => {
    const off = choice === TenantFlagChoice.OFF;
    try {
      await setTenant.mutateAsync({ key: flag.key, tenantId, off });
      toast.success(off ? `Đã tắt riêng cho ${name}` : `${name} đã theo hệ thống`);
    } catch (err) {
      toast.error(apiErrorMessage(err, `Chưa đổi được cho ${name}`));
    }
  };

  if (hasFailed(tenantsQuery)) return <TenantsLoadNote query={tenantsQuery} />;
  if (!tenants.length) {
    return (
      <p className='text-z-muted m-0 text-[13px]'>
        {isLoading ? 'Đang tải danh sách sàn…' : 'Chưa có sàn nào.'}
      </p>
    );
  }

  return (
    <ul className='border-z-line divide-z-line-soft m-0 list-none divide-y rounded-xl border p-0'>
      {tenants.map((t) => {
        const on = isFlagOn(flag, t.id);
        const off = flag.offTenantIds.includes(t.id);
        return (
          <li key={t.id} className='flex flex-wrap items-center gap-3 px-3 py-2.5'>
            <ZTenantMark initial={t.initial} tone={t.markTone} />
            {/* The basis sends the choice to its own line on phones instead of cutting the name */}
            <div className='min-w-0 flex-[1_1_160px]'>
              <div className='truncate text-[13px] font-semibold'>{t.name}</div>
              <ZHealth level={on ? HealthLevel.OK : HealthLevel.NONE} className='text-[12px]'>
                {on ? 'Đang bật' : 'Đang tắt'}
              </ZHealth>
            </div>
            {canEdit ? (
              <ZSegmented
                ariaLabel={`${flag.name} cho ${t.name}`}
                value={off ? TenantFlagChoice.OFF : TenantFlagChoice.FOLLOW}
                onValueChange={(choice) => void change(t.id, t.name, choice)}
                size='xs'
                options={TENANT_CHOICE_OPTIONS}
              />
            ) : (
              off && <span className='text-z-muted text-[12px]'>Tắt riêng</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
