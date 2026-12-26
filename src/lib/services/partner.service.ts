import { BaseService, type Page } from './base.service';
import type {
  CreateKeyBody,
  EndpointBody,
  PartnerDeliveryRaw,
  PartnerEndpointRaw,
  PartnerKeyRaw,
  UpdateEndpointBody
} from './partner.types';

const seg = encodeURIComponent;

// A tenant's API keys and outgoing webhooks: /api/v1/admin/partner/:tenantId (super admins only)
class PartnerApiService extends BaseService {
  constructor() {
    super('/api/admin/partner');
  }

  keys(tenantId: string): Promise<PartnerKeyRaw[] | null> {
    return this.get(`/${seg(tenantId)}/keys`);
  }

  // The full key is returned this once and never again
  createKey(
    tenantId: string,
    body: CreateKeyBody
  ): Promise<{ key: PartnerKeyRaw; secret: string }> {
    return this.post(`/${seg(tenantId)}/keys`, body);
  }

  revokeKey(tenantId: string, id: string): Promise<unknown> {
    return this.delete(`/${seg(tenantId)}/keys/${seg(id)}`);
  }

  endpoints(tenantId: string): Promise<PartnerEndpointRaw[] | null> {
    return this.get(`/${seg(tenantId)}/webhooks`);
  }

  createEndpoint(
    tenantId: string,
    body: EndpointBody
  ): Promise<{ endpoint: PartnerEndpointRaw; signing_secret: string }> {
    return this.post(`/${seg(tenantId)}/webhooks`, body);
  }

  updateEndpoint(tenantId: string, id: string, body: UpdateEndpointBody): Promise<unknown> {
    return this.patch(`/${seg(tenantId)}/webhooks/${seg(id)}`, body);
  }

  deleteEndpoint(tenantId: string, id: string): Promise<unknown> {
    return this.delete(`/${seg(tenantId)}/webhooks/${seg(id)}`);
  }

  rotateSecret(tenantId: string, id: string): Promise<{ signing_secret: string }> {
    return this.post(`/${seg(tenantId)}/webhooks/${seg(id)}/rotate-secret`);
  }

  // Sends at once and reports how the broker's server answered
  testEndpoint(tenantId: string, id: string): Promise<PartnerDeliveryRaw> {
    return this.post(`/${seg(tenantId)}/webhooks/${seg(id)}/test`);
  }

  deliveries(
    tenantId: string,
    params: { endpoint_id?: string; page: number; page_size: number }
  ): Promise<Page<PartnerDeliveryRaw>> {
    return this.getPage(`/${seg(tenantId)}/deliveries`, params);
  }

  retryDelivery(tenantId: string, id: string): Promise<unknown> {
    return this.post(`/${seg(tenantId)}/deliveries/${seg(id)}/retry`);
  }
}

export const partnerApi = new PartnerApiService();
