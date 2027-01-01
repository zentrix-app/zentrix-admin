'use client';

import { ZButton, zText } from '@/components/zentrix/primitives';
import { ZDayField } from '@/components/zentrix/day-field';
import { ZFilterSelect } from '@/components/zentrix/z-filter-select';
import { SearchField } from '@/features/members/components/search-field';
import { TradeType, type TradeFilters } from '../api/types';
import { SEARCH_PLACEHOLDER, STATUS_OPTIONS, TYPE_LABEL } from '../constants';

const TYPE_OPTIONS = Object.values(TradeType).map((t) => ({ value: t, label: TYPE_LABEL[t] }));

interface TradeFiltersBarProps {
  value: TradeFilters;
  onChange: (next: TradeFilters) => void;
}

export function TradeFiltersBar({ value, onChange }: TradeFiltersBarProps) {
  const dirty = Object.values(value).some(Boolean);
  return (
    <div className='flex flex-col gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
      <SearchField
        value={value.search}
        onValueChange={(search) => onChange({ ...value, search })}
        label='Tìm lệnh giao dịch'
        placeholder={SEARCH_PLACEHOLDER}
      />
      <div className='flex flex-wrap items-end gap-3'>
        <div className='w-[150px]'>
          <label htmlFor='trade-type' className={zText.label}>
            Loại
          </label>
          <ZFilterSelect
            id='trade-type'
            anyLabel='Mọi loại'
            value={value.type}
            onValueChange={(type) => onChange({ ...value, type })}
            options={TYPE_OPTIONS}
          />
        </div>
        <div className='w-[170px]'>
          <label htmlFor='trade-status' className={zText.label}>
            Trạng thái
          </label>
          <ZFilterSelect
            id='trade-status'
            anyLabel='Mọi trạng thái'
            value={value.status}
            onValueChange={(status) => onChange({ ...value, status })}
            options={STATUS_OPTIONS}
          />
        </div>
        <ZDayField
          id='trade-from'
          label='Đóng từ ngày'
          max={value.toDay}
          value={value.fromDay}
          onValueChange={(fromDay) => onChange({ ...value, fromDay })}
        />
        <ZDayField
          id='trade-to'
          label='Đến ngày'
          min={value.fromDay}
          value={value.toDay}
          onValueChange={(toDay) => onChange({ ...value, toDay })}
        />
        {dirty && (
          <ZButton size='sm' variant='ghost' onClick={() => onChange({ search: '' })}>
            Xoá bộ lọc
          </ZButton>
        )}
      </div>
    </div>
  );
}
