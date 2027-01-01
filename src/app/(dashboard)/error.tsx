'use client';

import { useQueryClient } from '@tanstack/react-query';
import { ErrorNotice } from '@/components/layout/error-notice';

// A crash inside one page; the sidebar and header stay usable
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  const queryClient = useQueryClient();
  const handleRetry = () => {
    // The crashed page no longer observes its data, which may be what broke it; the page frame keeps its own
    queryClient.removeQueries({ type: 'inactive' });
    retry();
  };
  return <ErrorNotice error={error} actionLabel='Thử lại' onAction={handleRetry} />;
}
