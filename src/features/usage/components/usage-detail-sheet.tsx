'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { ZButton, ZHealth, ZKv, ZPill, ZTenantMark, zText } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { PLAN_TIER_TONE } from '@/features/plans/constants';
import { tenantDetailHref } from '@/features/tenants/routes';
import { formatLastDay, formatReportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { useRetained } from '../hooks/use-retained';
import { NO_PLAN_LABEL, USAGE_LEVEL_LABEL } from '../constants';
import type { TenantUsageRow } from '../types';
import { UsageDetailMeter } from './usage-meter';

interface UsageDetailSheetProps {
  row: TenantUsageRow | null;
  onClose: () => void;
}

export function UsageDetailSheet({ row: current, onClose }: UsageDetailSheetProps) {
  const row = useRetained(current);
  const name = row?.tenant?.name ?? row?.code ?? '';

  return (
    <Sheet open={!!current} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className='bg-z-surface border-z-line text-z-fg w-full gap-0 overflow-y-auto px-6 sm:max-w-md max-[520px]:px-4'>
        {row && (
          <>
            <SheetHeader className='flex-row items-center gap-3 pb-4'>
              <ZTenantMark
                initial={row.tenant?.initial ?? '?'}
                tone={row.tenant?.markTone}
                size='md'
              />
              <div className='min-w-0'>
                <SheetTitle className='text-z-fg text-[16px]'>{name}</SheetTitle>
                <SheetDescription className='text-z-muted text-[12px]'>
                  Từ {formatReportDay(row.periodStart)} đến {formatLastDay(row.periodEnd)}
                </SheetDescription>
              </div>
            </SheetHeader>
            <div className='text-[13px]'>
              <ZKv
                label='Gói'
                value={
                  row.plan ? (
                    <ZPill tone={PLAN_TIER_TONE[row.plan.tier]}>{row.plan.name}</ZPill>
                  ) : (
                    NO_PLAN_LABEL
                  )
                }
              />
              {row.plan && (
                <ZKv
                  label='Mức sử dụng'
                  value={<ZHealth level={row.level}>{USAGE_LEVEL_LABEL[row.level]}</ZHealth>}
                />
              )}
            </div>
            <h3 className='text-z-muted mt-5 mb-1 text-[12px] font-semibold'>Theo hạn mức</h3>
            <div>
              {row.metrics.map((m) => (
                <UsageDetailMeter key={m.metric} usage={m} />
              ))}
            </div>
            <SheetFooter className='mt-6 gap-2.5 pb-2'>
              <ZButton asChild>
                <Link href={ADMIN_ROUTES.plans}>Xem gói của sàn</Link>
              </ZButton>
              <Link
                href={tenantDetailHref(row.code)}
                className={cn(
                  zText.link,
                  'mt-1 inline-flex items-center justify-center gap-1 text-[13px]'
                )}
              >
                Mở trang sàn <Icons.zChevronRight size={14} aria-hidden='true' />
              </Link>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
