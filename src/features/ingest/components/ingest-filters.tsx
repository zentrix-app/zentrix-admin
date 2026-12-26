'use client';

import { ZButton, zFieldClass, zText } from '@/components/zentrix/primitives';
import { ZFilterSelect } from '@/components/zentrix/z-filter-select';
import { cn } from '@/lib/utils';
import { IngestSource, IngestStatus, type IngestFilters } from '../api/types';
import { INGEST_SOURCE_LABEL, INGEST_STATUS_META } from '../constants';

const STATUS_OPTIONS = Object.values(IngestStatus).map((s) => ({
  value: s,
  label: INGEST_STATUS_META[s].label
}));
const SOURCE_OPTIONS = Object.values(IngestSource).map((s) => ({
  value: s,
  label: INGEST_SOURCE_LABEL[s]
}));

interface IngestFiltersBarProps {
  value: IngestFilters;
  onChange: (next: IngestFilters) => void;
}

export function IngestFiltersBar({ value, onChange }: IngestFiltersBarProps) {
  const narrowed = !!value.source || !!value.date;
  return (
    <div className='flex flex-wrap items-end gap-3 px-6 pt-4 max-[760px]:px-4'>
      <div className='w-[170px]'>
        <label htmlFor='ingest-status' className={zText.label}>
          Trạng thái
        </label>
        <ZFilterSelect
          id='ingest-status'
          anyLabel='Mọi trạng thái'
          value={value.status}
          onValueChange={(status) => onChange({ ...value, status })}
          options={STATUS_OPTIONS}
        />
      </div>
      <div className='w-[170px]'>
        <label htmlFor='ingest-source' className={zText.label}>
          Nguồn
        </label>
        <ZFilterSelect
          id='ingest-source'
          anyLabel='Mọi nguồn'
          value={value.source}
          onValueChange={(source) => onChange({ ...value, source })}
          options={SOURCE_OPTIONS}
        />
      </div>
      <div>
        <label htmlFor='ingest-date' className={zText.label}>
          Ngày sao kê
        </label>
        <input
          id='ingest-date'
          type='date'
          value={value.date ?? ''}
          onChange={(e) => onChange({ ...value, date: e.target.value || undefined })}
          className={cn(zFieldClass, 'h-8 w-[150px] text-[13px]')}
        />
      </div>
      {narrowed && (
        <ZButton size='sm' variant='ghost' onClick={() => onChange({ status: value.status })}>
          Xoá bộ lọc
        </ZButton>
      )}
    </div>
  );
}
