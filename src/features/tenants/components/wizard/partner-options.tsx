'use client';

import { ZPill } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import type { BrokerPartner } from '../../api/partners';
import { EMPTY_VALUE } from '../../constants';
import { formatDate } from '../../utils/format';

interface PartnerOptionsProps {
  name: string;
  partners: BrokerPartner[];
  value: string;
  onChange: (clientId: string) => void;
  onBlur: () => void;
}

// Zentrix membership line for a broker-reported partner
const memberLabel = (p: BrokerPartner) =>
  p.tenantUserId
    ? `Đã đăng nhập Zentrix${p.role ? ` · vai trò ${p.role}` : ''}`
    : 'Chưa đăng nhập Zentrix';

export function PartnerOptions({ name, partners, value, onChange, onBlur }: PartnerOptionsProps) {
  return (
    <div role='radiogroup' aria-label='Gợi ý partner từ sàn' className='flex flex-col gap-2'>
      {partners.map((p) => {
        const checked = p.clientId === value;
        return (
          <label
            key={p.clientId}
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
              value={p.clientId}
              checked={checked}
              onChange={() => onChange(p.clientId)}
              onBlur={onBlur}
              className='accent-z-primary size-[18px] shrink-0'
            />
            <span className='min-w-0 flex-1'>
              <span className='font-mono font-bold'>{p.clientId}</span>{' '}
              <span className='text-z-muted text-[11px]'>
                · partner {p.partnerCode ?? EMPTY_VALUE}
              </span>
              <span className='text-z-muted block text-[11px]'>
                {memberLabel(p)} · sàn báo {formatDate(p.reportedAt)}
              </span>
            </span>
            <ZPill tone='pri'>Gợi ý từ sàn</ZPill>
          </label>
        );
      })}
    </div>
  );
}
