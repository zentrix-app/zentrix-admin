import { enumLookup } from '@/lib/enum-lookup';
import type { KycProfileRaw, KycRowRaw } from '@/lib/services/compliance.types';
import { KycDocumentKind, KycStatus, type KycProfileDto, type KycRowDto } from './types';

const STATUSES = enumLookup(KycStatus);

export const toKycRow = (raw: KycRowRaw): KycRowDto => ({
  tenantUserId: raw.tenant_user_id,
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  memberName: raw.member_name,
  memberEmail: raw.member_email,
  status: STATUSES.get(raw.status),
  country: raw.country,
  idType: raw.id_type,
  submittedAt: raw.submitted_at,
  reviewedAt: raw.reviewed_at ?? undefined
});

export function toKycProfile(raw: KycProfileRaw): KycProfileDto {
  const sent = new Set(raw.documents);
  return {
    ...toKycRow(raw),
    fullName: raw.full_name,
    birthDate: raw.birth_date,
    idNumber: raw.id_number,
    rejectReason: raw.reject_reason || undefined,
    reviewedBy: raw.reviewed_by_email ?? undefined,
    // Fixed order, whatever order they were uploaded in
    documents: Object.values(KycDocumentKind).filter((kind) => sent.has(kind))
  };
}
