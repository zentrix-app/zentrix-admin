'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { zText } from '@/components/zentrix/primitives';
import { ZSwitch } from '@/components/zentrix/z-switch';
import { useTenants } from '@/features/tenants/api/queries';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { hasFailed } from '@/lib/query-group';

const CHECKBOX_CLASS =
  'border-z-line2 data-[state=checked]:bg-z-primary data-[state=checked]:border-z-primary data-[state=checked]:text-z-on-primary';

interface TenantScopeFieldProps {
  // Off for a broker's own account, which needs an explicit list
  allowAll: boolean;
  allTenants: boolean;
  tenantIds: string[];
  error?: string;
  onAllChange: (all: boolean) => void;
  onIdsChange: (ids: string[]) => void;
}

// Either every tenant, now and later, or an explicit list
export function TenantScopeField(props: TenantScopeFieldProps) {
  const { allowAll, tenantIds, error, onAllChange, onIdsChange } = props;
  const allTenants = allowAll && props.allTenants;
  const tenantsQuery = useTenants();
  const { data: tenants = [], isLoading } = tenantsQuery;
  const chosen = new Set(tenantIds);
  const toggle = (id: string, on: boolean) =>
    onIdsChange(on ? [...tenantIds, id] : tenantIds.filter((t) => t !== id));

  return (
    <fieldset className='m-0 border-0 p-0'>
      <legend className={zText.label}>Phạm vi sàn</legend>
      {allowAll && (
        <label htmlFor='admin-all-tenants' className='mb-3 flex items-center gap-2.5 text-[13px]'>
          <ZSwitch id='admin-all-tenants' checked={allTenants} onCheckedChange={onAllChange} />
          Tất cả sàn, kể cả sàn thêm sau này
        </label>
      )}
      {!allTenants && (
        <div className='border-z-line flex max-h-44 flex-col gap-2.5 overflow-y-auto rounded-xl border p-3 pointer-coarse:gap-0 pointer-coarse:py-1'>
          {tenants.map((t) => {
            const id = `admin-tenant-${t.code}`;
            return (
              <label
                key={t.id}
                htmlFor={id}
                className='flex items-center gap-2.5 pointer-coarse:min-h-11'
              >
                <Checkbox
                  id={id}
                  className={CHECKBOX_CLASS}
                  checked={chosen.has(t.id)}
                  onCheckedChange={(on) => toggle(t.id, on === true)}
                />
                <span className='text-[13px]'>
                  {t.name} <span className='text-z-muted font-mono text-[11px]'>{t.code}</span>
                </span>
              </label>
            );
          })}
          <TenantsLoadNote query={tenantsQuery} />
          {!tenants.length && !hasFailed(tenantsQuery) && (
            <p className='text-z-muted m-0 text-[12px]'>
              {isLoading ? 'Đang tải danh sách sàn…' : 'Chưa có sàn nào'}
            </p>
          )}
        </div>
      )}
      {error && <p className='text-z-down-text mt-1.5 mb-0 text-[11px]'>{error}</p>}
    </fieldset>
  );
}
