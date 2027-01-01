import PageContainer from '@/components/layout/page-container';
import { KpiTableSkeleton } from '@/components/layout/page-skeletons';

// The overview has its title in the header bar, so the body starts with the figures
export function OverviewSkeleton() {
  return (
    <PageContainer isLoading customSkeleton={<KpiTableSkeleton />}>
      {null}
    </PageContainer>
  );
}
