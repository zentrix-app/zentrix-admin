'use client';

import { ZButton, zText } from '@/components/zentrix/primitives';
import { ZDayField } from '@/components/zentrix/day-field';
import { LoadErrorNote } from '@/components/zentrix/load-error';
import { ZFilterSelect } from '@/components/zentrix/z-filter-select';
import { hasFailed } from '@/lib/query-group';
import { useTeamMembers } from '../api/queries';
import { AuditCategory, type AuditFilters } from '../api/types';
import { AUDIT_CATEGORY_LABEL } from '../constants';

const CATEGORY_OPTIONS = Object.values(AuditCategory).map((c) => ({
  value: c,
  label: AUDIT_CATEGORY_LABEL[c]
}));

interface AuditFiltersBarProps {
  value: AuditFilters;
  onChange: (next: AuditFilters) => void;
  // Only super admins may list the other admins
  canPickAdmin: boolean;
}

export function AuditFiltersBar({ value, onChange, canPickAdmin }: AuditFiltersBarProps) {
  const membersQuery = useTeamMembers(canPickAdmin);
  const { data: members = [] } = membersQuery;
  const dirty = Object.values(value).some(Boolean);
  return (
    <div className='flex flex-wrap items-end gap-3 px-6 pt-4 max-[760px]:px-4'>
      <div className='w-[180px]'>
        <label htmlFor='audit-category' className={zText.label}>
          Loại
        </label>
        <ZFilterSelect
          id='audit-category'
          anyLabel='Mọi loại'
          value={value.category}
          onValueChange={(category) => onChange({ ...value, category })}
          options={CATEGORY_OPTIONS}
        />
      </div>
      {canPickAdmin && hasFailed(membersQuery) && (
        <LoadErrorNote title='Không tải được danh sách người thao tác.' query={membersQuery} />
      )}
      {canPickAdmin && !hasFailed(membersQuery) && (
        <div className='w-[200px]'>
          <label htmlFor='audit-admin' className={zText.label}>
            Người thao tác
          </label>
          <ZFilterSelect
            id='audit-admin'
            anyLabel='Mọi người'
            value={value.adminId}
            onValueChange={(adminId) => onChange({ ...value, adminId })}
            options={members.map((m) => ({ value: m.id, label: m.name || m.email }))}
          />
        </div>
      )}
      <ZDayField
        id='audit-from'
        label='Từ ngày'
        max={value.toDay}
        value={value.fromDay}
        onValueChange={(fromDay) => onChange({ ...value, fromDay })}
      />
      <ZDayField
        id='audit-to'
        label='Đến ngày'
        min={value.fromDay}
        value={value.toDay}
        onValueChange={(toDay) => onChange({ ...value, toDay })}
      />
      {dirty && (
        <ZButton size='sm' variant='ghost' onClick={() => onChange({})}>
          Xoá bộ lọc
        </ZButton>
      )}
    </div>
  );
}
