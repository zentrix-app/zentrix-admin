import { Suspense } from 'react';
import { PageShellSkeleton } from '@/components/layout/page-container';
import { OverviewView } from '@/features/dashboard/components/overview-view';

// useSearchParams in the overview needs a Suspense boundary
export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<PageShellSkeleton hasEyebrow={false} hasActions={false} />}>
      <OverviewView />
    </Suspense>
  );
}
