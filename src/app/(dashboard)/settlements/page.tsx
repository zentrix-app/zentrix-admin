import { Suspense } from 'react';
import { PageShellSkeleton } from '@/components/layout/page-container';
import { SettlementsView } from '@/features/settlements/components/settlements-view';

// Suspense boundary for the ?settlement= selection read via useSearchParams
export default function SettlementsPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <SettlementsView />
    </Suspense>
  );
}
