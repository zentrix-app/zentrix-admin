'use client';

import { ZPill } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { EMPTY_VALUE } from '../../constants';
import type { ReportedPartner } from './wizard-sample';

interface PartnerOptionsProps {
  name: string;
  partners: ReportedPartner[];
  value: string;
  onChange: (id: string) => void;
  onBlur: () => void;
}

export function PartnerOptions({ name, partners, value, onChange, onBlur }: PartnerOptionsProps) {
  return (
    <div role='radiogroup' aria-label='Đối tác do sàn báo' className='flex flex-col gap-2'>
      {partners.map((p) => {
        const checked = p.id === value;
        return (
          <label
            key={p.id}
            className={cn(
              'flex cursor-pointer items-center gap-3.5 rounded-[14px] px-4 py-3.5',
              checked
                ? 'border-z-primary bg-z-primary-softer border-2'
                : 'border-z-line hover:bg-z-hover border'
            )}
          >
            <input
              type='radio'
              name={name}
              value={p.id}
              checked={checked}
              onChange={() => onChange(p.id)}
              onBlur={onBlur}
              className='accent-z-primary size-[18px] shrink-0'
            />
            <span className='min-w-0 flex-1'>
              <span className='font-mono font-bold'>{p.id}</span>{' '}
              <span className='text-z-muted text-[11px]'>
                · partner {p.partnerCode ?? EMPTY_VALUE}
              </span>
              <span className='text-z-muted block text-[11px]'>
                Email {p.email ?? EMPTY_VALUE} · sàn báo {p.reportedAt}
              </span>
            </span>
            <ZPill tone={p.partnerCode ? 'pri' : 'neu'}>
              {p.partnerCode ? 'Có mã partner' : 'Chưa có mã partner'}
            </ZPill>
          </label>
        );
      })}
    </div>
  );
}
