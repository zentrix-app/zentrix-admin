import { zText } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { EmailStatus, type EmailLogFilters, type EmailTemplateDto } from '../api/types';
import { EMAIL_STATUS_META } from '../constants';

// Radix Select cannot hold an empty value
const ANY = 'any';

const STATUS_OPTIONS = [
  { value: ANY, label: 'Mọi kết quả' },
  ...Object.values(EmailStatus).map((s) => ({ value: s, label: EMAIL_STATUS_META[s].label }))
];

interface EmailLogFiltersBarProps {
  value: EmailLogFilters;
  templates: EmailTemplateDto[];
  onChange: (next: EmailLogFilters) => void;
}

export function EmailLogFiltersBar({ value, templates, onChange }: EmailLogFiltersBarProps) {
  const templateOptions = [
    { value: ANY, label: 'Mọi loại' },
    ...templates.map((t) => ({ value: t.key, label: t.name }))
  ];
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
        <ZSelect
          id='email-log-template'
          size='sm'
          value={value.template ?? ANY}
          onValueChange={(v) => onChange({ ...value, template: v === ANY ? undefined : v })}
          options={templateOptions}
        />
      </div>
      <div className='w-[200px]'>
        <label htmlFor='email-log-status' className={zText.label}>
          Kết quả
        </label>
        <ZSelect
          id='email-log-status'
          size='sm'
          value={value.status ?? ANY}
          onValueChange={(v) =>
            onChange({ ...value, status: v === ANY ? undefined : (v as EmailStatus) })
          }
          options={STATUS_OPTIONS}
        />
      </div>
    </div>
  );
}
