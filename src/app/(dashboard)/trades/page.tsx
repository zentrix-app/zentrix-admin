import { Suspense } from 'react';
import { PageShellSkeleton } from '@/components/layout/page-container';
import { ListDetailSkeleton } from '@/components/layout/page-skeletons';
import { firstParam } from '@/features/tenants/routes';
import { TradesView } from '@/features/trades/components/trades-view';
import { SEARCH_PARAM } from '@/features/trades/constants';

interface TradesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

// ?q= prefills the search; the ?trade= selection is read via useSearchParams and needs the Suspense boundary
export default async function TradesPage({ searchParams }: TradesPageProps) {
  const search = firstParam((await searchParams)[SEARCH_PARAM]);
  return (
    <Suspense
      fallback={
        <PageShellSkeleton hasActions={false}>
          <ListDetailSkeleton />
        </PageShellSkeleton>
      }
    >
      <TradesView key={search} initialSearch={search} />
    </Suspense>
  );
}
