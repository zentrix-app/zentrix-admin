import * as React from 'react';
import Link from 'next/link';
import { ZButton, ZIconTile, ZPill } from '@/components/zentrix/primitives';
import type { TenantSignal } from '../../api/types';
import { EMPTY_VALUE, HEALTH_TONE } from '../../constants';

export interface ConnectionTileData {
  key: string;
  title: string;
  icon: React.ReactNode;
  signal: TenantSignal;
  action?: { label: string; href: string };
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
        {tile.action && (
          <ZButton asChild size='sm'>
            <Link href={tile.action.href}>{tile.action.label}</Link>
          </ZButton>
        )}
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
