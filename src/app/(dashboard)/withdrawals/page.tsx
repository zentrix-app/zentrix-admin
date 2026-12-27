import { Suspense } from 'react';
import { PageShellSkeleton } from '@/components/layout/page-container';
import { WithdrawalsView } from '@/features/withdrawals/components/withdrawals-view';

// Suspense boundary for the ?withdrawal= selection read via useSearchParams
export default function WithdrawalsPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <WithdrawalsView />
    </Suspense>
  );
}
