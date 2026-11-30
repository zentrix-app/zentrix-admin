import * as React from 'react';
import { ZIconTile, ZPill } from '@/components/zentrix/primitives';
import type { TenantSignal } from '../../api/types';
import { EMPTY_VALUE, HEALTH_TONE } from '../../constants';
import { ToastButton } from '../shared/toast-button';

export interface ConnectionTileData {
  key: string;
  title: string;
  icon: React.ReactNode;
  signal: TenantSignal;
  action: string;
}

export function ConnectionTile({ tile }: { tile: ConnectionTileData }) {
  const { signal } = tile;
  const tone = HEALTH_TONE[signal.level];
  return (
    <div className='border-z-line bg-z-sunken flex min-w-0 flex-col gap-2.5 rounded-[16px] border p-[18px]'>
      <div className='flex items-center justify-between'>
        <ZIconTile size='sm' tone={tone}>
          {tile.icon}
        </ZIconTile>
        <ToastButton size='sm' message={`${tile.action} · ${tile.title}`}>
          {tile.action}
        </ToastButton>
      </div>
      <div>
        <div className='text-z-muted text-[11px]'>{tile.title}</div>
        <ZPill tone={tone} dot className='mt-1.5 h-[26px] text-[13px]'>
          {signal.headline ?? signal.label}
        </ZPill>
      </div>
      <div className='text-z-muted text-[11px]'>{signal.hint ?? EMPTY_VALUE}</div>
    </div>
  );
}
