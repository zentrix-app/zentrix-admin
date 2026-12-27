'use client';

import { ZAvatar, ZPill, ZTable, ZTd, ZTenantMark, ZTh } from '@/components/zentrix/primitives';
import { WithdrawalSource } from '@/features/wallet/api/types';
import { cn } from '@/lib/utils';
import { CHAIN_TONE, SOURCE_LABEL, type EmptyCopy } from '../constants';
import { formatDayTime } from '../lib/format';
import { chainLabel, sentHint } from '../lib/labels';
import type { WithdrawalView } from '../types';
import { WithdrawalEmptyRow, WithdrawalLoadingRows } from './withdrawal-table-states';

const BASE_COLUMNS = 4;

interface WithdrawalTableProps {
  rows: WithdrawalView[];
  showTenant: boolean;
  now: Date;
  loading: boolean;
  emptyCopy: EmptyCopy;
  activeId?: string;
  onActivate: (id: string) => void;
  checked: Set<string>;
  // Absent hides the selection column
  onToggle?: (id: string) => void;
}

export function WithdrawalTable({
  rows,
  showTenant,
  now,
  loading,
  emptyCopy,
  activeId,
  onActivate,
  checked,
  onToggle
}: WithdrawalTableProps) {
  const columns = BASE_COLUMNS + Number(showTenant) + Number(!!onToggle);
  return (
    <ZTable cards aria-busy={loading || undefined}>
      <thead>
        <tr>
          {onToggle && (
            <ZTh className='w-11'>
              <span className='sr-only'>Chọn</span>
            </ZTh>
          )}
          <ZTh>Người rút</ZTh>
          {showTenant && <ZTh>Sàn</ZTh>}
          <ZTh align='right'>Số tiền</ZTh>
          <ZTh>Gửi lên chain</ZTh>
          <ZTh>Trên chain</ZTh>
        </tr>
      </thead>
      <tbody>
        {loading && <WithdrawalLoadingRows selectable={!!onToggle} showTenant={showTenant} />}
        {!loading && rows.length === 0 && <WithdrawalEmptyRow copy={emptyCopy} columns={columns} />}
        {rows.map((row) => {
          const hint = sentHint(row, now);
          const active = row.id === activeId;
          return (
            <tr
              key={row.id}
              onClick={() => onActivate(row.id)}
              className={cn('cursor-pointer', active && '[&>td]:bg-z-primary-softer')}
            >
              {onToggle && (
                <ZTd
                  slot='end'
                  onClick={(e) => e.stopPropagation()}
                  // Never sent on chain, so there is nothing to recheck
                  className={cn('max-[760px]:order-last', row.approvable && 'max-[760px]:hidden')}
                >
                  {/* The label widens the hit area to the padding around the box */}
                  <label className='-m-3 inline-flex cursor-pointer p-3 align-middle pointer-coarse:-m-3.5 pointer-coarse:p-3.5'>
                    <input
                      type='checkbox'
                      aria-label={`Chọn ${row.code}`}
                      checked={checked.has(row.id)}
                      disabled={row.approvable}
                      onChange={() => onToggle(row.id)}
                      className='accent-z-primary size-4 cursor-pointer align-middle disabled:cursor-not-allowed disabled:opacity-40'
                    />
                  </label>
                </ZTd>
              )}
              <ZTd slot='title'>
                <button
                  type='button'
                  aria-label={`Xem chi tiết ${row.code}`}
                  aria-current={active ? 'true' : undefined}
                  className='flex cursor-pointer items-center gap-2.5 text-left'
                >
                  <ZAvatar size='sm' initials={row.user.initials} tone={row.user.tone} />
                  <span>
                    <span className='block font-semibold'>
                      {row.user.name}{' '}
                      {row.user.tier && (
                        <ZPill className='h-[18px] px-1.5 text-[10px]'>{row.user.tier}</ZPill>
                      )}{' '}
                      {row.source === WithdrawalSource.AUTO && (
                        <ZPill tone='info' className='h-[18px] px-1.5 text-[10px]'>
                          {SOURCE_LABEL[row.source]}
                        </ZPill>
                      )}
                    </span>
                    <span className='text-z-muted font-mono text-[11.5px]'>{row.code}</span>
                  </span>
                </button>
              </ZTd>
              {showTenant && (
                <ZTd slot='start' className='max-[760px]:order-last'>
                  <span className='flex items-center gap-2'>
                    <ZTenantMark initial={row.tenant.initial} tone={row.tenant.tone} />
                    <span className='text-[12px]'>{row.tenant.name}</span>
                  </span>
                </ZTd>
              )}
              <ZTd slot='value' align='right' className='font-bold max-[760px]:text-[16px]'>
                {row.amountText}
              </ZTd>
              <ZTd slot='end'>
                <div className='num text-[12px]'>
                  {formatDayTime(row.broadcastAt ?? row.createdAt)}
                </div>
                <div className={cn('text-[11px]', hint.className)}>{hint.text}</div>
              </ZTd>
              <ZTd slot='start'>
                <ZPill tone={CHAIN_TONE[row.chain.state]} dot>
                  {chainLabel(row)}
                </ZPill>
              </ZTd>
            </tr>
          );
        })}
      </tbody>
    </ZTable>
  );
}
