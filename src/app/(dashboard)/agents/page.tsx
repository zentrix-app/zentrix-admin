import { Suspense } from 'react';
import PageContainer from '@/components/layout/page-container';
import { AgentsView } from '@/features/agents/components/agents-view';

// Suspense boundary for the ?agent= selection read via useSearchParams
export default function AdminAgentsPage() {
  return (
    <Suspense fallback={<PageContainer isLoading>{null}</PageContainer>}>
      <AgentsView />
    </Suspense>
  );
}
