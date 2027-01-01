import { Suspense } from 'react';
import { PageShellSkeleton } from '@/components/layout/page-container';
import { StatementsView } from '@/features/statements/components/statements-view';

// Suspense boundary for the ?statement= selection read via useSearchParams
export default function StatementsPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <StatementsView />
    </Suspense>
  );
}
