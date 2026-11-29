import { useMutation, useQuery } from '@tanstack/react-query';
import { statementService } from './service';
import type { UploadReportPayload } from '../types';

export const statementKeys = {
  all: ['statements'] as const,
  list: () => [...statementKeys.all, 'list'] as const
};

export function useStatements() {
  return useQuery({ queryKey: statementKeys.list(), queryFn: () => statementService.list() });
}

export function useUploadStatement() {
  return useMutation({
    mutationFn: (payload: UploadReportPayload) => statementService.uploadReport(payload)
  });
}
