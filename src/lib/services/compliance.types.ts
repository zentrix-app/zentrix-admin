// Raw /api/v1/admin/kyc and /api/v1/admin/support payloads (backend-go compliance-svc)
export interface KycRowRaw {
  tenant_user_id: string;
  tenant_id: string;
  tenant_code: string;
  member_name: string;
  member_email: string;
  status: string;
  country: string;
  id_type: string;
  submitted_at: string;
  reviewed_at: string | null;
}

// Every read of this one is written to the audit log
export interface KycProfileRaw extends KycRowRaw {
  full_name: string;
  birth_date: string;
  id_number: string;
  reject_reason: string;
  reviewed_by_email: string | null;
  documents: string[] | null;
}

export interface TicketMessageRaw {
  id: string;
  from: string;
  author_name: string;
  body: string;
  created_at: string;
}

export interface TicketRaw {
  id: string;
  tenant_id: string;
  tenant_code: string;
  tenant_user_id: string;
  member_name: string;
  category: string;
  subject: string;
  status: string;
  reference: string;
  created_at: string;
  updated_at: string;
  // Only on GET /support/tickets/:id
  messages?: TicketMessageRaw[] | null;
}

export interface QueueParams {
  status?: string;
  tenant_id?: string;
  page: number;
  page_size: number;
}

export interface TicketQueueParams extends QueueParams {
  category?: string;
}
