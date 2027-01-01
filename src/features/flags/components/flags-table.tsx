'use client';

import { Icons } from '@/components/icons';
import { ZHealth, ZTable, ZTd, ZTh, zText, zTextCol } from '@/components/zentrix/primitives';
import { HealthLevel } from '@/features/tenants/api/types';
import { formatReportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import type { FeatureFlagDto } from '../api/types';

interface FlagsTableProps {
  flags: FeatureFlagDto[];
  onOpen: (key: string) => void;
}

export function FlagsTable({ flags, onOpen }: FlagsTableProps) {
  if (flags.length === 0) {
    return (
      <p className='text-z-muted m-0 px-6 py-10 text-center text-[13px]'>
        Chưa có cờ tính năng nào.
      </p>
    );
  }
  return (
    <ZTable>
      <thead>
        <tr>
          <ZTh className={zTextCol}>Tính năng</ZTh>
          <ZTh>Toàn hệ thống</ZTh>
          <ZTh align='right'>Tắt riêng</ZTh>
          <ZTh>Đổi lần cuối</ZTh>
          <ZTh align='right'>
            <span className='sr-only'>Mở</span>
          </ZTh>
        </tr>
      </thead>
      <tbody>
        {flags.map((flag) => (
          <tr key={flag.key} className='cursor-pointer' onClick={() => onOpen(flag.key)}>
            <ZTd className='max-w-[460px] whitespace-normal'>
              <button
                type='button'
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen(flag.key);
                }}
                className='text-z-fg block cursor-pointer border-0 bg-transparent p-0 text-left'
              >
                <span className='block font-semibold'>{flag.name}</span>
                <span className='text-z-muted block text-[12px]'>{flag.description}</span>
                <span className={cn(zText.mono, 'text-z-muted text-[11px]')}>{flag.key}</span>
              </button>
            </ZTd>
            <ZTd>
              <ZHealth level={flag.enabled ? HealthLevel.OK : HealthLevel.NONE}>
                {flag.enabled ? 'Bật' : 'Tắt'}
              </ZHealth>
            </ZTd>
            <ZTd
              align='right'
              className={flag.offTenantIds.length ? 'font-semibold' : 'text-z-muted'}
            >
              {flag.offTenantIds.length ? `${flag.offTenantIds.length} sàn` : '—'}
            </ZTd>
            <ZTd className='text-[13px]'>
              {flag.updatedBy ? (
                <>
                  <span className='block'>{flag.updatedBy}</span>
                  <span className='text-z-muted text-[12px]'>
                    {formatReportDay(flag.updatedAt)}
                  </span>
                </>
              ) : (
                <span className='text-z-muted'>Chưa ai đổi</span>
              )}
            </ZTd>
            <ZTd align='right'>
              <Icons.zChevronRight size={16} className='text-z-muted' aria-hidden='true' />
            </ZTd>
          </tr>
        ))}
      </tbody>
    </ZTable>
  );
}
