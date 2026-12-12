import { Suspense } from 'react';
import { AgentsView } from '@/features/agents/components/agents-view';

// Suspense boundary for the ?agent= selection read via useSearchParams
export default function AdminAgentsPage() {
  return (
    <Suspense>
      <AgentsView />
    </Suspense>
  );
}
