import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query';
import type { TenantDto } from '@/features/tenants/api/types';
import { queryGroup } from '@/lib/query-group';
import { brokerCodeOf } from '../lib/broker-code';
import { invalidateStatementViews, statementKeys } from './queries';
import { submissionService } from './submission-service';

const submissionKey = (tenantId: string) =>
  [...statementKeys.all, 'submissions', tenantId] as const;

// broker-svc lists submissions one broker at a time
export function useSubmissions(tenants: TenantDto[]) {
  const queries = useQueries({
    queries: tenants.map((t) => ({
      queryKey: submissionKey(t.id),
      queryFn: () => submissionService.list(brokerCodeOf(t), t.id)
    }))
  });
  return {
    ...queryGroup(queries),
    rows: queries
      .flatMap((q) => q.data ?? [])
      .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  };
}

// Refreshes on failure too: another admin may have reviewed it first
function useSubmissionMutation<V, R>(mutationFn: (vars: V) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => invalidateStatementViews(queryClient)
  });
}

interface SubmitVars {
  brokerCode: string;
  fileName: string;
  statement: string;
}

export const useSubmitStatement = () =>
  useSubmissionMutation(({ brokerCode, fileName, statement }: SubmitVars) =>
    submissionService.submit(brokerCode, fileName, statement)
  );

export const useApproveSubmission = () =>
  useSubmissionMutation((id: string) => submissionService.approve(id));

export const useRejectSubmission = () =>
  useSubmissionMutation(({ id, reason }: { id: string; reason: string }) =>
    submissionService.reject(id, reason)
  );
