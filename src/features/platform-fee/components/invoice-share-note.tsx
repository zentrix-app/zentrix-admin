'use client';

import { useSubscriptions } from '@/features/subscriptions/api/queries';
import { SubscriptionStatus } from '@/features/subscriptions/api/types';
import { formatPercent } from '@/lib/format-number';

// The plan may charge the same rebate a second time, on the broker's invoice
export function InvoiceShareNote({ tenantId }: { tenantId: string }) {
  const plan = useSubscriptions().data?.find((s) => s.tenantId === tenantId);
  if (!plan || plan.status === SubscriptionStatus.CANCELED || plan.revenueSharePct <= 0)
    return null;
  return (
    <p className='text-z-muted m-0 text-[12px]'>
      Hoá đơn của sàn này còn tính {formatPercent(plan.revenueSharePct)} trên toàn bộ số sàn trả,
      chưa trừ phí theo lot.
    </p>
  );
}
