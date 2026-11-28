'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { PayoutStatus } from '../api/types';

interface PayoutStatusBadgeProps {
  status: PayoutStatus;
  className?: string;
  showIcon?: boolean;
}

interface StatusConfig {
  label: string;
  containerClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STATUS_CONFIG_MAP: Record<PayoutStatus, StatusConfig> = {
  [PayoutStatus.CONFIRMED]: {
    label: 'Thành công',
    containerClass: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    icon: Icons.shieldCheck
  },
  [PayoutStatus.BROADCAST]: {
    label: 'Đang xác nhận khối',
    containerClass: 'bg-blue-500/10 border-blue-500/20 text-blue-400 animate-pulse',
    icon: Icons.clock
  },
  [PayoutStatus.FAILED]: {
    label: 'Thất bại',
    containerClass: 'bg-destructive/10 border-destructive/20 text-destructive',
    icon: Icons.alertCircle
  },
  [PayoutStatus.REQUESTED]: {
    label: 'Chờ duyệt',
    containerClass: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    icon: Icons.clock
  }
};

export function PayoutStatusBadge({ status, className, showIcon = true }: PayoutStatusBadgeProps) {
  const config = STATUS_CONFIG_MAP[status] ?? STATUS_CONFIG_MAP[PayoutStatus.REQUESTED];
  const IconComponent = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-black uppercase tracking-wider shadow-sm leading-none shrink-0',
        config.containerClass,
        className
      )}
    >
      {showIcon && <IconComponent className='size-3.5 shrink-0' />}
      {config.label}
    </span>
  );
}
