import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { NAV_COUNTS_KEY } from '@/features/navigation/use-nav-counts';
import { CURRENT_ADMIN_KEY } from '@/features/team/hooks/use-current-admin';
import { tenantKeys } from '@/features/tenants/api/queries';
import { statementService } from './service';
import type { PullStatementPayload, UploadReportPayload } from '../types';

export const statementKeys = {
  all: ['statements'] as const,
  list: () => [...statementKeys.all, 'list'] as const
};

// A new statement changes the statement list, every tenant's last statement and the sidebar badge
function invalidateStatementViews(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: statementKeys.all }),
    queryClient.invalidateQueries({ queryKey: tenantKeys.all }),
    queryClient.invalidateQueries({ queryKey: NAV_COUNTS_KEY })
  ]);
}

export function useStatements() {
  return useQuery({ queryKey: statementKeys.list(), queryFn: () => statementService.list() });
}

export function useUploadStatement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UploadReportPayload) => statementService.uploadReport(payload),
    onSuccess: () => invalidateStatementViews(queryClient),
    // A refusal can mean this admin was just demoted
    onError: () => queryClient.invalidateQueries({ queryKey: CURRENT_ADMIN_KEY })
  });
}

export function usePullStatement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PullStatementPayload) => statementService.pullStatement(payload),
    onSuccess: () => invalidateStatementViews(queryClient)
  });
}
