import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey
} from '@tanstack/react-query';
import { emailService } from './service';
import type { EmailContent, EmailLogFilters } from './types';

export const EMAIL_LOG_PAGE_SIZE = 50;

export const emailKeys = {
  all: ['emails'] as const,
  templates: () => [...emailKeys.all, 'templates'] as const,
  preview: (key: string, content: EmailContent) =>
    [...emailKeys.all, 'preview', key, content] as const,
  logs: () => [...emailKeys.all, 'logs'] as const,
  logPage: (filters: EmailLogFilters, page: number) =>
    [...emailKeys.logs(), filters, page] as const,
  settings: () => [...emailKeys.all, 'settings'] as const
};

export const useEmailTemplates = () =>
  useQuery({ queryKey: emailKeys.templates(), queryFn: () => emailService.templates() });

export const useEmailPreview = (key: string, content: EmailContent) =>
  useQuery({
    queryKey: emailKeys.preview(key, content),
    queryFn: ({ signal }) => emailService.preview(key, content, signal),
    placeholderData: (previous, query) => (query?.queryKey[2] === key ? previous : undefined),
    retry: false
  });

export const useEmailLogs = (filters: EmailLogFilters, page: number) =>
  useQuery({
    queryKey: emailKeys.logPage(filters, page),
    queryFn: () => emailService.logs(filters, page, EMAIL_LOG_PAGE_SIZE),
    placeholderData: keepPreviousData,
    // Emails go out all the time, so opening the history always reads it again
    staleTime: 0
  });

export const useEmailSettings = () =>
  useQuery({ queryKey: emailKeys.settings(), queryFn: () => emailService.settings() });

function useEmailMutation<T>(run: (input: T) => Promise<unknown>, stale: QueryKey) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSettled: () => queryClient.invalidateQueries({ queryKey: stale })
  });
}

export const useSaveEmailContent = () =>
  useEmailMutation(emailService.saveContent, emailKeys.templates());
export const useResetEmailContent = () =>
  useEmailMutation(emailService.resetContent, emailKeys.templates());
export const useSetEmailEnabled = () =>
  useEmailMutation(emailService.setEnabled, emailKeys.templates());
// Failed attempts are in the history too
export const useSendTestEmail = () => useEmailMutation(emailService.sendTest, emailKeys.logs());
export const useResendEmail = () => useEmailMutation(emailService.resend, emailKeys.logs());
export const useSaveEmailSettings = () =>
  useEmailMutation(emailService.saveSettings, emailKeys.settings());
