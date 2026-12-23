'use client';

import * as React from 'react';
import { ZButton, zFieldClass, zText } from '@/components/zentrix/primitives';
import { LoadErrorNote } from '@/components/zentrix/load-error';
import { ZSelect } from '@/components/zentrix/z-select';
import { hasFailed } from '@/lib/query-group';
import { cn } from '@/lib/utils';
import { useTeamMembers } from '../api/queries';
import { AuditCategory, type AuditFilters } from '../api/types';
import { AUDIT_CATEGORY_LABEL } from '../constants';

// Radix Select cannot hold an empty value
const ANY = 'any';

const CATEGORY_OPTIONS = [
  { value: ANY, label: 'Mọi loại' },
  ...Object.values(AuditCategory).map((c) => ({ value: c, label: AUDIT_CATEGORY_LABEL[c] }))
];

interface AuditFiltersBarProps {
  value: AuditFilters;
  onChange: (next: AuditFilters) => void;
  // Only super admins may list the other admins
  canPickAdmin: boolean;
}

function DayInput({
  id,
  label,
  ...props
}: { id: string; label: string } & React.ComponentProps<'input'>) {
  return (
    <div>
      <label htmlFor={id} className={zText.label}>
        {label}
      </label>
      <input
        id={id}
        type='date'
        className={cn(zFieldClass, 'h-8 w-[150px] text-[13px]')}
        {...props}
      />
    </div>
  );
}

export function AuditFiltersBar({ value, onChange, canPickAdmin }: AuditFiltersBarProps) {
  const membersQuery = useTeamMembers(canPickAdmin);
  const { data: members = [] } = membersQuery;
  const adminOptions = [
    { value: ANY, label: 'Mọi người' },
    ...members.map((m) => ({ value: m.id, label: m.name || m.email }))
  ];
  const dirty = Object.values(value).some(Boolean);
  return (
    <div className='flex flex-wrap items-end gap-3 px-6 pt-4 max-[760px]:px-4'>
      <div className='w-[180px]'>
        <label htmlFor='audit-category' className={zText.label}>
          Loại
        </label>
        <ZSelect
          id='audit-category'
          size='sm'
          value={value.category ?? ANY}
          onValueChange={(v) =>
            onChange({ ...value, category: v === ANY ? undefined : (v as AuditCategory) })
          }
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
          <ZSelect
            id='audit-admin'
            size='sm'
            value={value.adminId ?? ANY}
            onValueChange={(v) => onChange({ ...value, adminId: v === ANY ? undefined : v })}
            options={adminOptions}
          />
        </div>
      )}
      <DayInput
        id='audit-from'
        label='Từ ngày'
        max={value.toDay}
        value={value.fromDay ?? ''}
        onChange={(e) => onChange({ ...value, fromDay: e.target.value || undefined })}
      />
      <DayInput
        id='audit-to'
        label='Đến ngày'
        min={value.fromDay}
        value={value.toDay ?? ''}
        onChange={(e) => onChange({ ...value, toDay: e.target.value || undefined })}
      />
      {dirty && (
        <ZButton size='sm' variant='ghost' onClick={() => onChange({})}>
          Xoá bộ lọc
        </ZButton>
      )}
    </div>
  );
}
