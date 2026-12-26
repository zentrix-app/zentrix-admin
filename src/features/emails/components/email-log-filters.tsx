import { zText } from '@/components/zentrix/primitives';
import { ZFilterSelect } from '@/components/zentrix/z-filter-select';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { EmailStatus, type EmailLogFilters, type EmailTemplateDto } from '../api/types';
import { EMAIL_STATUS_META } from '../constants';

const STATUS_OPTIONS = Object.values(EmailStatus).map((s) => ({
  value: s,
  label: EMAIL_STATUS_META[s].label
}));

interface EmailLogFiltersBarProps {
  value: EmailLogFilters;
  templates: EmailTemplateDto[];
  onChange: (next: EmailLogFilters) => void;
}

export function EmailLogFiltersBar({ value, templates, onChange }: EmailLogFiltersBarProps) {
  return (
    <div className='flex flex-wrap items-end gap-3 px-6 pt-4 max-[760px]:px-4'>
      <div className='w-[240px]'>
        <ZTextField
          id='email-log-search'
          type='search'
          label='Người nhận'
          placeholder='Tìm theo email'
          className='h-8 text-[13px]'
          value={value.search ?? ''}
          onValueChange={(search) => onChange({ ...value, search: search || undefined })}
        />
      </div>
      <div className='w-[200px]'>
        <label htmlFor='email-log-template' className={zText.label}>
          Loại email
        </label>
        <ZFilterSelect
          id='email-log-template'
          anyLabel='Mọi loại'
          value={value.template}
          onValueChange={(template) => onChange({ ...value, template })}
          options={templates.map((t) => ({ value: t.key, label: t.name }))}
        />
      </div>
      <div className='w-[200px]'>
        <label htmlFor='email-log-status' className={zText.label}>
          Kết quả
        </label>
        <ZFilterSelect
          id='email-log-status'
          anyLabel='Mọi kết quả'
          value={value.status}
          onValueChange={(status) => onChange({ ...value, status })}
          options={STATUS_OPTIONS}
        />
      </div>
    </div>
  );
}
