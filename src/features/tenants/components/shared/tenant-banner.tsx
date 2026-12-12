import * as React from 'react';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

export enum BannerTone {
  WARN = 'warn',
  INFO = 'info'
}

// Info is the canvas soft note box; warn is `.banner.warn`
const BANNER_CLASS: Record<BannerTone, { box: string; icon: string }> = {
  [BannerTone.WARN]: {
    box: 'bg-z-warn-soft border-z-warn-soft gap-3.5 rounded-[16px] border px-3.5 py-3',
    icon: 'text-z-warn'
  },
  [BannerTone.INFO]: { box: 'bg-z-info-soft gap-3 rounded-[14px] px-4 py-3.5', icon: 'text-z-info' }
};

interface TenantBannerProps {
  tone?: BannerTone;
  children: React.ReactNode;
  className?: string;
}

export function TenantBanner({ tone = BannerTone.WARN, children, className }: TenantBannerProps) {
  const cls = BANNER_CLASS[tone];
  return (
    <div className={cn('flex items-start', cls.box, className)}>
      <Icons.zInfo size={16} aria-hidden='true' className={cn('mt-0.5 shrink-0', cls.icon)} />
      <div className='text-z-text2 text-[12px]'>{children}</div>
    </div>
  );
}
