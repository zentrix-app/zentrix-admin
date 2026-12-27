import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZAvatar, ZBarList, ZButton, ZKv } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { AgentDto } from '../api/types';
import { changeWord, formatChange, formatPct, isDown, r1Text, r2Text } from '../utils';
import { AgentTrend } from './agent-trend';

export interface AgentDetailProps {
  agent: AgentDto;
  tenantName: string;
  periodLabel: string;
  // False while no agent has an earlier period to compare with
  showChange: boolean;
  // SheetTitle at phone width so the dialog stays labelled
  Title?: React.ElementType;
  onClose: () => void;
  onFilter: () => void;
  onCopyLink: () => void;
}

function StatTile({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className='bg-z-sunken rounded-xl px-3 py-2.5'>
      <div className='text-z-muted text-[11px]'>{label}</div>
      <div className='num font-bold'>{value}</div>
    </div>
  );
}

export function AgentDetail({
  agent,
  tenantName,
  periodLabel,
  showChange,
  Title = 'div',
  ...actions
}: AgentDetailProps) {
  const down = isDown(agent.changePct);
  const topTraders = agent.topTraders.map((t) => ({
    key: t.id,
    label: t.self ? `${t.name} (lệnh của chính F1)` : t.name,
    value: t.commissionUsd,
    display: <span className='text-[11px]'>{formatAmount(t.commissionUsd)}</span>
  }));

  return (
    <>
      <div className='border-z-line-soft flex items-center gap-3 border-b px-[18px] py-4'>
        <ZAvatar initials={agent.initials} tone={agent.avatarTone} />
        <div className='min-w-0 flex-1'>
          <Title className='text-z-fg truncate text-sm font-bold'>{agent.name}</Title>
          <div className='text-z-muted text-[11px]'>F1 · {tenantName}</div>
        </div>
        <button
          type='button'
          onClick={actions.onClose}
          aria-label='Đóng'
          className='text-z-muted hover:bg-z-hover hover:text-z-fg inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border-0 bg-transparent'
        >
          <Icons.close size={16} />
        </button>
      </div>
      <div className='flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-[18px] py-4'>
        <div>
          <div className='text-z-muted text-[11px]'>Hoa hồng của F1 · {periodLabel}</div>
          <div className='flex items-baseline gap-2'>
            <span className='num text-[26px] font-bold tracking-[-0.02em]'>
              {formatAmount(agent.commissionUsd)}
            </span>
            {showChange && (
              <span
                className={cn(
                  'text-[11px] font-semibold',
                  down ? 'text-z-down-text' : 'text-z-up-text'
                )}
              >
                {formatChange(agent.changePct)} {changeWord(agent.changePct)}
              </span>
            )}
          </div>
          <AgentTrend values={agent.trend} />
        </div>
        <div className='grid grid-cols-2 gap-2'>
          <StatTile label='Hoa hồng cả nhánh' value={formatAmount(agent.branchUsd)} />
          <StatTile
            label='Thu hồi cả nhánh'
            value={`${formatAmount(agent.branchRecalledUsd)} · ${formatPct(agent.clawbackPct)}`}
          />
          <StatTile label='Trader' value={`${agent.activeTraders}/${agent.traders} có lệnh`} />
          <StatTile label='Lot' value={formatAmount(agent.lots)} />
        </div>
        <section aria-label='Mức chia hôm nay' className='text-[12px]'>
          <h3 className='m-0 text-[12px] font-semibold'>Mức chia hôm nay</h3>
          <ZKv label='R1 · F0 chia cho nhánh' value={r1Text(agent.r1Pct)} />
          <ZKv label='R2 · F1 chia cho trader' value={r2Text(agent.r2Pct)} />
          <p className='text-z-muted m-0 text-[11px]'>
            Hoa hồng ở trên tính theo mức lúc từng lệnh đóng.
          </p>
        </section>
        <div>
          <div className='text-z-muted mb-1.5 text-[11px]'>Hoa hồng F1 có từ từng trader (USD)</div>
          <ZBarList items={topTraders} className='gap-0 [&>div]:h-[30px]' />
        </div>
      </div>
      <div className='border-z-line-soft bg-z-sunken flex gap-2 border-t px-[18px] py-3'>
        <ZButton size='sm' variant='soft' className='flex-1' onClick={actions.onFilter}>
          <Icons.adjustments /> Lọc theo đại lý này
        </ZButton>
        <ZButton size='sm' className='flex-1' onClick={actions.onCopyLink}>
          <Icons.zCopy /> Sao chép link
        </ZButton>
      </div>
    </>
  );
}
