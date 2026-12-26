import { useQuery } from '@tanstack/react-query';
import { adminService, ADMIN_MAX_PAGE_SIZE } from '@/lib/services/admin.service';
import type { AdminMemberRaw } from '@/lib/services/admin.types';
import { fetchAll } from '@/lib/services/fetch-all';
import { tenantKeys } from './queries';

export interface F0Candidate {
  tenantUserId: string;
  userId: number;
  name: string;
  email: string;
}

// wallet-svc only promotes an unlinked member that has no upline yet
export const isF0Candidate = (m: AdminMemberRaw): boolean =>
  m.role !== 'F0' && m.status === 'ACTIVE' && !m.parent_tenant_user_id && !m.linked_at;

const toCandidate = (m: AdminMemberRaw): F0Candidate => ({
  tenantUserId: m.tenant_user_id,
  userId: m.user_id,
  name: m.name,
  email: m.email
});

// Members of the tenant who logged in via SSO and can become its F0
export function useF0Candidates(tenantId: string) {
  return useQuery({
    queryKey: [...tenantKeys.all, 'f0-candidates', tenantId] as const,
    queryFn: async () => {
      const { items } = await fetchAll(
        (page) =>
          adminService.members({
            tenant_id: tenantId,
            page,
            page_size: ADMIN_MAX_PAGE_SIZE
          }),
        (m) => m.tenant_user_id
      );
      return items.filter(isF0Candidate).map(toCandidate);
    },
    enabled: !!tenantId
  });
}
