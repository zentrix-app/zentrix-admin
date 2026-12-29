export enum KycStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum KycDocumentKind {
  ID_FRONT = 'ID_FRONT',
  ID_BACK = 'ID_BACK',
  SELFIE = 'SELFIE'
}

export interface KycRowDto {
  tenantUserId: string;
  tenantId: string;
  tenantCode: string;
  memberName: string;
  memberEmail: string;
  // Undefined for a status this version does not know; such a row offers no action
  status?: KycStatus;
  country: string;
  idType: string;
  // Exactly as received: a decision sends it back to name the submission it is about
  submittedAt: string;
  reviewedAt?: string;
}

export interface KycProfileDto extends KycRowDto {
  fullName: string;
  // YYYY-MM-DD
  birthDate: string;
  idNumber: string;
  rejectReason?: string;
  reviewedBy?: string;
  documents: KycDocumentKind[];
}

export interface MemberKycDto {
  // Undefined when the list was cut before this member was found
  submitted?: boolean;
  status?: KycStatus;
}

// One submission of one member
export type KycSubmission = Pick<KycRowDto, 'tenantUserId' | 'submittedAt'>;

export interface KycFilters {
  status: KycStatus;
  tenantId?: string;
}
