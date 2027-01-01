import { Suspense } from 'react';
import { PageShellSkeleton } from '@/components/layout/page-container';
import { ListDetailSkeleton } from '@/components/layout/page-skeletons';
import { StatementsView } from '@/features/statements/components/statements-view';

// Suspense boundary for the ?statement= selection read via useSearchParams
export default function StatementsPage() {
  return (
    <Suspense
      fallback={
        <PageShellSkeleton>
          <ListDetailSkeleton hasKpis />
        </PageShellSkeleton>
      }
    >
      <StatementsView />
    </Suspense>
  );
}
