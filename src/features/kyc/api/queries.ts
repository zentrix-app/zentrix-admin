import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { WalletRef } from '@/features/wallet/api/types';
import { isConflict } from '@/lib/services/base.service';
import { type FetchedAll, isTruncated } from '@/lib/services/fetch-all';
import { kycService } from './service';
import type { KycDocumentKind, KycFilters, KycRowDto, KycSubmission, MemberKycDto } from './types';

const PAGE_SIZE = 50;
const QUEUE_REFRESH_MS = 60_000;

export const kycKeys = {
  all: ['kyc'] as const,
  lists: () => [...kycKeys.all, 'list'] as const,
  list: (filters: KycFilters, page: number) => [...kycKeys.lists(), filters, page] as const,
  tenant: (tenantId: string) => [...kycKeys.lists(), 'tenant', tenantId] as const,
  profile: (tenantUserId: string) => [...kycKeys.all, 'profile', tenantUserId] as const,
  // Per submission, so a reloaded profile never shows the images of the one before
  document: ({ tenantUserId, submittedAt }: KycSubmission, kind: KycDocumentKind) =>
    [...kycKeys.all, 'document', tenantUserId, submittedAt, kind] as const
};

export function useKycQueue(filters: KycFilters, page: number, enabled: boolean) {
  return useQuery({
    queryKey: kycKeys.list(filters, page),
    queryFn: () => kycService.list(filters, page, PAGE_SIZE),
    placeholderData: keepPreviousData,
    refetchInterval: QUEUE_REFRESH_MS,
    staleTime: 0,
    enabled
  });
}

export function memberKyc(list: FetchedAll<KycRowDto>, tenantUserId: string): MemberKycDto {
  const row = list.items.find((r) => r.tenantUserId === tenantUserId);
  if (row) return { submitted: true, status: row.status };
  return { submitted: isTruncated(list) ? undefined : false };
}

// Verification status alone, read without opening the profile
export function useMemberKyc({ tenantId, tenantUserId }: WalletRef) {
  return useQuery({
    queryKey: kycKeys.tenant(tenantId),
    queryFn: () => kycService.listTenant(tenantId),
    select: (list) => memberKyc(list, tenantUserId)
  });
}

// Identity data: dropped from memory when the sheet closes, and never read again behind the admin's back
// because each read is logged
const IDENTITY_QUERY = {
  gcTime: 0,
  staleTime: Infinity,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false
} as const;

export function useKycProfile(tenantUserId: string) {
  return useQuery({
    ...IDENTITY_QUERY,
    queryKey: kycKeys.profile(tenantUserId),
    queryFn: () => kycService.profile(tenantUserId)
  });
}

export function useKycDocument(submission: KycSubmission, kind: KycDocumentKind) {
  return useQuery({
    ...IDENTITY_QUERY,
    queryKey: kycKeys.document(submission, kind),
    queryFn: ({ signal }) => kycService.document(submission.tenantUserId, kind, signal)
  });
}

// The sheet closes after a decision, so only the queue refreshes. On a conflict the reviewed profile is outdated:
// it is dropped and read again before anything else can be decided
function useKycDecision<T extends KycSubmission>(mutationFn: (vars: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onError: (err, { tenantUserId }) => {
      if (isConflict(err)) {
        void queryClient.resetQueries({ queryKey: kycKeys.profile(tenantUserId) });
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: kycKeys.lists() })
  });
}

export const useApproveKyc = () => useKycDecision(kycService.approve);

export const useRejectKyc = () => useKycDecision(kycService.reject);
