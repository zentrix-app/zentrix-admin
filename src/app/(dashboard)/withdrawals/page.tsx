import { Suspense } from 'react';
import { PageShellSkeleton } from '@/components/layout/page-container';
import { ListDetailSkeleton } from '@/components/layout/page-skeletons';
import { WithdrawalsView } from '@/features/withdrawals/components/withdrawals-view';

// Suspense boundary for the ?withdrawal= selection read via useSearchParams
export default function WithdrawalsPage() {
  return (
    <Suspense
      fallback={
        <PageShellSkeleton>
          <ListDetailSkeleton hasKpis />
        </PageShellSkeleton>
      }
    >
      <WithdrawalsView />
    </Suspense>
  );
}
