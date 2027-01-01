import { Suspense } from 'react';
import { PageShellSkeleton } from '@/components/layout/page-container';
import { ListDetailSkeleton } from '@/components/layout/page-skeletons';
import { SupportView } from '@/features/support/components/support-view';

// ?ticket= opens one conversation directly; useSearchParams needs the Suspense boundary
export default function SupportPage() {
  return (
    <Suspense
      fallback={
        <PageShellSkeleton hasActions={false}>
          <ListDetailSkeleton list={5} />
        </PageShellSkeleton>
      }
    >
      <SupportView />
    </Suspense>
  );
}
