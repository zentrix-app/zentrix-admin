import { BaseService, fetchWithRefresh, type Page } from './base.service';
import type {
  KycProfileRaw,
  KycRowRaw,
  QueueParams,
  TicketQueueParams,
  TicketRaw
} from './compliance.types';

const seg = encodeURIComponent;

// Identity checks and support tickets: /api/v1/admin/{kyc,support}
class ComplianceApiService extends BaseService {
  constructor() {
    super('/api/admin');
  }

  kycList(params: QueueParams): Promise<Page<KycRowRaw>> {
    return this.getPage('/kyc', { ...params });
  }

  kycProfile(tenantUserId: string): Promise<KycProfileRaw> {
    return this.get(`/kyc/${seg(tenantUserId)}`);
  }

  // Identity papers: read into memory only, never into the browser cache
  async kycDocument(tenantUserId: string, kind: string, signal?: AbortSignal): Promise<Blob> {
    const url = `${this.baseURL}/kyc/${seg(tenantUserId)}/documents/${seg(kind)}`;
    const res = await fetchWithRefresh(url, { cache: 'no-store', signal });
    return res.ok ? res.blob() : this.handleResponse<Blob>(res);
  }

  // submittedAt names the submission that was reviewed; a newer one is refused with 409
  approveKyc(tenantUserId: string, submittedAt: string): Promise<unknown> {
    return this.post(`/kyc/${seg(tenantUserId)}/approve`, { submitted_at: submittedAt });
  }

  rejectKyc(tenantUserId: string, submittedAt: string, reason: string): Promise<unknown> {
    return this.post(`/kyc/${seg(tenantUserId)}/reject`, { submitted_at: submittedAt, reason });
  }

  tickets(params: TicketQueueParams): Promise<Page<TicketRaw>> {
    return this.getPage('/support/tickets', { ...params });
  }

  ticket(id: string): Promise<TicketRaw> {
    return this.get(`/support/tickets/${seg(id)}`);
  }

  replyTicket(id: string, body: string): Promise<unknown> {
    return this.post(`/support/tickets/${seg(id)}/messages`, { body });
  }

  closeTicket(id: string): Promise<unknown> {
    return this.post(`/support/tickets/${seg(id)}/close`);
  }
}

export const complianceApi = new ComplianceApiService();
