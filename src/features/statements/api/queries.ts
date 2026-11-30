import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tenantKeys } from '@/features/tenants/api/queries';
import { statementService } from './service';
import type { PullStatementPayload, UploadReportPayload } from '../types';

export const statementKeys = {
  all: ['statements'] as const,
  list: () => [...statementKeys.all, 'list'] as const
};

// Per-tenant statement lists live under the tenants key
const TENANT_STATEMENTS_KEY = [...tenantKeys.all, 'statements'] as const;

export function useStatements() {
  return useQuery({ queryKey: statementKeys.list(), queryFn: () => statementService.list() });
}

export function useUploadStatement() {
  return useMutation({
    mutationFn: (payload: UploadReportPayload) => statementService.uploadReport(payload)
  });
}

export function usePullStatement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PullStatementPayload) => statementService.pullStatement(payload),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: statementKeys.all }),
        queryClient.invalidateQueries({ queryKey: TENANT_STATEMENTS_KEY })
      ])
  });
}
