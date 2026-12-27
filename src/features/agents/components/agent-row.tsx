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
  selected: boolean;
  href: string;
  onSelect: (id: string) => void;
}

export function AgentRow({ agent, tenant, selected, href, onSelect }: AgentRowProps) {
  const down = isDown(agent.changePct);
  return (
    <tr
      aria-current={selected || undefined}
      onClick={() => onSelect(agent.id)}
      className={cn('cursor-pointer', selected && '[&>td]:bg-z-primary-softer')}
    >
      <ZTd>
        <Link
          href={href}
          scroll={false}
          replace
          onClick={(e) => e.stopPropagation()}
          className='text-z-fg hover:text-z-fg flex items-center gap-2.5'
        >
          <ZAvatar size='sm' initials={agent.initials} tone={agent.avatarTone} />
          <span className='font-semibold'>{agent.name}</span>
        </Link>
      </ZTd>
      <ZTd>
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
      <ZTd align='right'>{agent.traders}</ZTd>
      <ZTd align='right'>{formatAmount(agent.lots)}</ZTd>
      <ZTd align='right' className='font-bold'>
        {formatAmount(agent.commissionUsd)}
        <span className='text-z-muted block text-[11px] font-medium'>
          cả nhánh {formatAmount(agent.branchUsd)}
        </span>
      </ZTd>
      <ZTd
        align='right'
        className={cn('font-semibold', down ? 'text-z-down-text' : 'text-z-up-text')}
      >
        <span className='sr-only'>{changeWord(agent.changePct)}</span>
        {formatChange(agent.changePct)}
      </ZTd>
      <ZTd
        align='right'
        className={cn(agent.clawbackPct >= CLAWBACK_ALERT_PCT && 'text-z-down-text font-semibold')}
      >
        {formatPct(agent.clawbackPct)}
      </ZTd>
    </tr>
  );
}
