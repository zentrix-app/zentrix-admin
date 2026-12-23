import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateAdminBody, UpdateAdminBody } from '@/lib/services/team.types';
import { CURRENT_ADMIN_KEY } from '../hooks/use-current-admin';
import { teamService } from './service';
import type { AdminCredentials, AuditFilters } from './types';

export const AUDIT_PAGE_SIZE = 50;

export const teamKeys = {
  all: ['team'] as const,
  members: () => [...teamKeys.all, 'members'] as const,
  audit: (filters: AuditFilters, page: number) => [...teamKeys.all, 'audit', filters, page] as const
};

export function useTeamMembers(enabled = true) {
  return useQuery({
    queryKey: teamKeys.members(),
    queryFn: () => teamService.members(),
    enabled
  });
}

export function useAuditLog(filters: AuditFilters, page: number, enabled = true) {
  return useQuery({
    queryKey: teamKeys.audit(filters, page),
    queryFn: () => teamService.auditLog(filters, page, AUDIT_PAGE_SIZE),
    enabled,
    placeholderData: keepPreviousData,
    // Every admin action adds a row, so opening the log always reads it again
    staleTime: 0
  });
}

// Not a mutation: the query client would keep a copy of the one-time password
export function useCreateAdmin() {
  const queryClient = useQueryClient();
  return async (body: CreateAdminBody): Promise<AdminCredentials> => {
    const credentials = await teamService.create(body);
    void queryClient.invalidateQueries({ queryKey: teamKeys.all });
    return credentials;
  };
}

export function useUpdateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateAdminBody }) =>
      teamService.update(id, body),
    // Also after a failure: a 403 can mean this admin was just demoted
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: teamKeys.all }),
        queryClient.invalidateQueries({ queryKey: CURRENT_ADMIN_KEY })
      ])
  });
}

// Not a mutation, for the same reason as creating an admin
export function useResetCredentials() {
  const queryClient = useQueryClient();
  return async (id: string): Promise<AdminCredentials> => {
    const credentials = await teamService.resetCredentials(id);
    void queryClient.invalidateQueries({ queryKey: teamKeys.all });
    return credentials;
  };
}
