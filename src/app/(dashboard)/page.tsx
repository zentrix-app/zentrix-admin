import { Suspense } from 'react';
import { OverviewSkeleton } from '@/features/dashboard/components/overview-skeleton';
import { OverviewView } from '@/features/dashboard/components/overview-view';

// useSearchParams in the overview needs a Suspense boundary
export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <OverviewView />
    </Suspense>
  );
}
