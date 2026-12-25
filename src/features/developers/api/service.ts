import type { Page } from '@/lib/services/base.service';
import { partnerApi } from '@/lib/services/partner.service';
import type { CreateKeyBody } from '@/lib/services/partner.types';
import { toApiKey, toDelivery, toEndpoint } from './mapper';
import type {
  ApiKeyDto,
  EndpointInput,
  UpdateEndpointInput,
  WebhookDeliveryDto,
  WebhookEndpointDto
} from './types';

export const developerService = {
  async apiKeys(tenantId: string): Promise<ApiKeyDto[]> {
    return ((await partnerApi.keys(tenantId)) ?? []).map(toApiKey);
  },

  async createKey(tenantId: string, body: CreateKeyBody): Promise<string> {
    return (await partnerApi.createKey(tenantId, body)).secret;
  },

  revokeKey: (tenantId: string, id: string) => partnerApi.revokeKey(tenantId, id),

  async endpoints(tenantId: string): Promise<WebhookEndpointDto[]> {
    return ((await partnerApi.endpoints(tenantId)) ?? []).map(toEndpoint);
  },

  async createEndpoint(tenantId: string, input: EndpointInput): Promise<string> {
    return (await partnerApi.createEndpoint(tenantId, input)).signing_secret;
  },

  updateEndpoint: (tenantId: string, { id, ...body }: UpdateEndpointInput) =>
    partnerApi.updateEndpoint(tenantId, id, body),

  deleteEndpoint: (tenantId: string, id: string) => partnerApi.deleteEndpoint(tenantId, id),

  async rotateSecret(tenantId: string, id: string): Promise<string> {
    return (await partnerApi.rotateSecret(tenantId, id)).signing_secret;
  },

  async testEndpoint(tenantId: string, id: string): Promise<WebhookDeliveryDto> {
    return toDelivery(await partnerApi.testEndpoint(tenantId, id));
  },

  async deliveries(
    tenantId: string,
    endpointId: string | undefined,
    page: number,
    pageSize: number
  ): Promise<Page<WebhookDeliveryDto>> {
    const result = await partnerApi.deliveries(tenantId, {
      endpoint_id: endpointId,
      page,
      page_size: pageSize
    });
    return { ...result, items: result.items.map(toDelivery) };
  },

  retryDelivery: (tenantId: string, id: string) => partnerApi.retryDelivery(tenantId, id)
};
