'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ZButton, ZPill } from '@/components/zentrix/primitives';
import { TenantDto } from '@/features/tenants/api/types';
import { formatAmount } from '@/lib/format-number';
import { AgentDto } from '../api/types';

interface AgentsFilterProps {
  tenants: TenantDto[];
  agents: AgentDto[];
  value: string[];
  onApply: (codes: string[]) => void;
}

const EMPTY_CELL = '—';

// Tenant filter popover; nothing or everything checked means no filter
export function AgentsFilter({ tenants, agents, value, onApply }: AgentsFilterProps) {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<string[]>([]);

  const commissionByTenant = React.useMemo(() => {
    const totals = new Map<string, number>();
    agents.forEach((a) =>
      totals.set(a.tenantCode, (totals.get(a.tenantCode) ?? 0) + a.commissionUsd)
    );
    return totals;
  }, [agents]);

  const onOpenChange = (next: boolean) => {
    if (next) setDraft(value.length ? value : tenants.map((t) => t.code));
    setOpen(next);
  };
  const toggle = (code: string) =>
    setDraft((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  const apply = () => {
    onApply(draft.length === tenants.length ? [] : draft);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <ZButton size='sm' aria-haspopup='dialog'>
          <Icons.adjustments /> Bộ lọc
          {value.length > 0 && (
            <ZPill tone='pri' className='h-[18px] px-1.5 text-[10.5px]'>
              {value.length}
            </ZPill>
          )}
        </ZButton>
      </PopoverTrigger>
      <PopoverContent
        align='end'
        role='dialog'
        aria-label='Bộ lọc đại lý'
        className='bg-z-surface border-z-line text-z-fg shadow-z-pop w-72 rounded-[14px] p-1.5'
      >
        <div className='text-z-muted flex justify-between px-2.5 py-1.5 text-[11px]'>
          <span>Sàn</span>
          <span>Hoa hồng các F1</span>
        </div>
        {tenants.map((t) => {
          const total = commissionByTenant.get(t.code);
          return (
            <label
              key={t.code}
              className='hover:bg-z-hover flex h-9 pointer-coarse:h-11 cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 text-[13px]'
            >
              <input
                type='checkbox'
                checked={draft.includes(t.code)}
                onChange={() => toggle(t.code)}
                className='accent-z-primary'
              />
              <span className='flex-1'>{t.name}</span>
              <span className='num text-z-muted text-[11px]'>
                {total ? formatAmount(total) : EMPTY_CELL}
              </span>
            </label>
          );
        })}
        <div className='flex justify-end gap-2 px-1 pt-1.5 pb-1'>
          <ZButton size='sm' onClick={() => setOpen(false)}>
            Huỷ
          </ZButton>
          <ZButton size='sm' variant='primary' onClick={apply} disabled={!draft.length}>
            Áp dụng
          </ZButton>
        </div>
      </PopoverContent>
    </Popover>
  );
}
