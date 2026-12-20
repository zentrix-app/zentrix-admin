'use client';

import { Icons } from '@/components/icons';
import { ZHealth, ZPill, ZTable, ZTd, ZTh, zText } from '@/components/zentrix/primitives';
import { HealthLevel } from '@/features/tenants/api/types';
import { cn } from '@/lib/utils';
import { FlagType, type FeatureFlagDto } from '../api/types';
import { FLAG_TYPE_META } from '../constants';
import { formatFlagTime, overrideCount } from '../utils';

interface FlagsTableProps {
  flags: FeatureFlagDto[];
  onOpen: (key: string) => void;
}

function GlobalState({ flag }: { flag: FeatureFlagDto }) {
  return (
    <span className='inline-flex items-center gap-2'>
      <ZHealth level={flag.enabled ? HealthLevel.OK : HealthLevel.NONE}>
        {flag.enabled ? 'Bật' : 'Tắt'}
      </ZHealth>
      {flag.type === FlagType.RELEASE && flag.enabled && (
        <span className='text-z-muted num text-[12px]'>{flag.rolloutPct ?? 0}% sàn</span>
      )}
    </span>
  );
}

export function FlagsTable({ flags, onOpen }: FlagsTableProps) {
  if (flags.length === 0) {
    return (
      <p className='text-z-muted m-0 px-6 py-10 text-center text-[13px]'>
        Không có cờ nào khớp bộ lọc.
      </p>
    );
  }
  return (
    <ZTable>
      <thead>
        <tr>
          <ZTh>Cờ</ZTh>
          <ZTh>Loại</ZTh>
          <ZTh>Toàn hệ thống</ZTh>
          <ZTh align='right'>Ghi đè</ZTh>
          <ZTh>Đổi lần cuối</ZTh>
          <ZTh align='right'>
            <span className='sr-only'>Mở</span>
          </ZTh>
        </tr>
      </thead>
      <tbody>
        {flags.map((flag) => {
          const type = FLAG_TYPE_META[flag.type];
          const count = overrideCount(flag);
          return (
            <tr key={flag.key} className='cursor-pointer' onClick={() => onOpen(flag.key)}>
              <ZTd className='max-w-[420px] whitespace-normal'>
                <button
                  type='button'
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpen(flag.key);
                  }}
                  className='text-z-fg block cursor-pointer border-0 bg-transparent p-0 text-left'
                >
                  <span className={cn(zText.mono, 'block font-semibold')}>{flag.key}</span>
                  <span className='text-z-muted block text-[12px]'>
                    {flag.name} · {flag.description}
                  </span>
                </button>
              </ZTd>
              <ZTd>
                <ZPill tone={type.tone}>{type.label}</ZPill>
              </ZTd>
              <ZTd>
                <GlobalState flag={flag} />
              </ZTd>
              <ZTd align='right' className={count ? 'font-semibold' : 'text-z-muted'}>
                {count ? `${count} sàn` : '—'}
              </ZTd>
              <ZTd className='text-[13px]'>
                <span className='block'>{flag.updatedBy}</span>
                <span className='text-z-muted text-[12px]'>{formatFlagTime(flag.updatedAt)}</span>
              </ZTd>
              <ZTd align='right'>
                <Icons.zChevronRight size={16} className='text-z-muted' aria-hidden='true' />
              </ZTd>
            </tr>
          );
        })}
      </tbody>
    </ZTable>
  );
}
