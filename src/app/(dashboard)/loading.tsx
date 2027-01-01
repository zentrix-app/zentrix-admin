import { PageShellSkeleton } from '@/components/layout/page-container';

// Shown the moment a link is clicked, until the page itself arrives
export default function DashboardLoading() {
  return <PageShellSkeleton hasActions={false} />;
}
