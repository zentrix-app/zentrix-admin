import Link from 'next/link';
import { ZAvatar, ZTd, ZTenantMark } from '@/components/zentrix/primitives';
import { TenantDto } from '@/features/tenants/api/types';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { AgentDto } from '../api/types';
import { CLAWBACK_ALERT_PCT } from '../constants';
import { changeWord, formatChange, formatPct, isDown, tenantLabel } from '../utils';

interface AgentRowProps {
  agent: AgentDto;
  tenant?: TenantDto;
  showTenant: boolean;
  showChange: boolean;
  selected: boolean;
  href: string;
  onSelect: (id: string) => void;
}

export function AgentRow({
  agent,
  tenant,
  showTenant,
  showChange,
  selected,
  href,
  onSelect
}: AgentRowProps) {
  const down = isDown(agent.changePct);
  return (
    <tr
      aria-current={selected || undefined}
      onClick={() => onSelect(agent.id)}
      className={cn('cursor-pointer', selected && '[&>td]:bg-z-primary-softer')}
    >
      <ZTd slot='title'>
        <Link
          href={href}
          onClick={(e) => {
            // A new tab keeps the link; a plain click selects through the row
            if (e.metaKey || e.ctrlKey || e.shiftKey) e.stopPropagation();
            else e.preventDefault();
          }}
          className='text-z-fg hover:text-z-fg flex items-center gap-2.5'
        >
          <ZAvatar size='sm' initials={agent.initials} tone={agent.avatarTone} />
          <span className='font-semibold'>{agent.name}</span>
        </Link>
      </ZTd>
      {showTenant && (
        <ZTd slot='start'>
          <span className='flex items-center gap-1.5 text-[12px]'>
            {tenant && (
              <ZTenantMark
                initial={tenant.initial}
                tone={tenant.markTone}
                className='size-[18px] rounded-[5px] text-[9px]'
              />
            )}
            {tenantLabel(agent.tenantCode, tenant?.name)}
          </span>
        </ZTd>
      )}
      <ZTd slot='start' label='Trader' align='right' className='max-[760px]:order-1'>
        {agent.traders}
      </ZTd>
      <ZTd slot='end' label='Lot' align='right' className='max-[760px]:order-1'>
        {formatAmount(agent.lots)}
      </ZTd>
      <ZTd slot='value' align='right' className='font-bold max-[760px]:text-[16px]'>
        {formatAmount(agent.commissionUsd)}
        <span className='text-z-muted block text-[11px] font-medium'>
          cả nhánh {formatAmount(agent.branchUsd)}
        </span>
      </ZTd>
      {showChange && (
        <ZTd
          slot='end'
          align='right'
          className={cn('font-semibold', down ? 'text-z-down-text' : 'text-z-up-text')}
        >
          <span className='sr-only'>{changeWord(agent.changePct)}</span>
          {formatChange(agent.changePct)}
        </ZTd>
      )}
      <ZTd
        slot='start'
        label='Thu hồi'
        align='right'
        className={cn(
          'max-[760px]:order-2',
          agent.clawbackPct >= CLAWBACK_ALERT_PCT && 'text-z-down-text font-semibold'
        )}
      >
        {formatPct(agent.clawbackPct)}
      </ZTd>
    </tr>
  );
}
