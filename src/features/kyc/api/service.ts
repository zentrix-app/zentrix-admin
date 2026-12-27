import type { Page } from '@/lib/services/base.service';
import { complianceApi } from '@/lib/services/compliance.service';
import { fetchAll, type FetchedAll } from '@/lib/services/fetch-all';
import { toKycProfile, toKycRow } from './mapper';
import type { KycDocumentKind, KycFilters, KycProfileDto, KycRowDto, KycSubmission } from './types';

// Largest page compliance-svc serves
const MAX_PAGE_SIZE = 200;

const toDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result)));
    reader.addEventListener('error', () => reject(reader.error));
    reader.readAsDataURL(blob);
  });

export const kycService = {
  async list(
    { status, tenantId }: KycFilters,
    page: number,
    size: number
  ): Promise<Page<KycRowDto>> {
    const result = await complianceApi.kycList({
      status,
      tenant_id: tenantId,
      page,
      page_size: size
    });
    return { ...result, items: result.items.map(toKycRow) };
  },

  // Every profile of a tenant without identity values: unlike opening a profile, this is not logged
  async listTenant(tenantId: string): Promise<FetchedAll<KycRowDto>> {
    const { items, total } = await fetchAll(
      (page) => complianceApi.kycList({ tenant_id: tenantId, page, page_size: MAX_PAGE_SIZE }),
      (row) => row.tenant_user_id
    );
    return { items: items.map(toKycRow), total };
  },

  async profile(tenantUserId: string): Promise<KycProfileDto> {
    return toKycProfile(await complianceApi.kycProfile(tenantUserId));
  },

  // A data URL lives and dies with the query that holds it, so no copy outlives the open profile
  async document(
    tenantUserId: string,
    kind: KycDocumentKind,
    signal?: AbortSignal
  ): Promise<string> {
    return toDataUrl(await complianceApi.kycDocument(tenantUserId, kind, signal));
  },

  approve: ({ tenantUserId, submittedAt }: KycSubmission) =>
    complianceApi.approveKyc(tenantUserId, submittedAt),

  reject: ({ tenantUserId, submittedAt, reason }: KycSubmission & { reason: string }) =>
    complianceApi.rejectKyc(tenantUserId, submittedAt, reason)
};
