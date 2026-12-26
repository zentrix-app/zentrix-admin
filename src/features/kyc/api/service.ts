import type { Page } from '@/lib/services/base.service';
import { complianceApi } from '@/lib/services/compliance.service';
import { toKycProfile, toKycRow } from './mapper';
import type { KycDocumentKind, KycFilters, KycProfileDto, KycRowDto, KycSubmission } from './types';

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
