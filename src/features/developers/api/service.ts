import {
  MOCK_API_KEYS,
  MOCK_SIGNING_SECRETS,
  MOCK_WEBHOOK_DELIVERIES,
  MOCK_WEBHOOK_ENDPOINTS
} from './mock';
import { ApiKeyDto, SigningSecretDto, WebhookDeliveryDto, WebhookEndpointDto } from './types';

// No developer API in the backend yet; resolves sample data per tenant
export const developerService = {
  async apiKeys(tenantCode: string): Promise<ApiKeyDto[]> {
    return MOCK_API_KEYS.filter((k) => k.tenantCode === tenantCode);
  },

  async webhookEndpoints(tenantCode: string): Promise<WebhookEndpointDto[]> {
    return MOCK_WEBHOOK_ENDPOINTS.filter((w) => w.tenantCode === tenantCode);
  },

  async webhookDeliveries(tenantCode: string): Promise<WebhookDeliveryDto[]> {
    const ids = new Set(
      MOCK_WEBHOOK_ENDPOINTS.filter((w) => w.tenantCode === tenantCode).map((w) => w.id)
    );
    return MOCK_WEBHOOK_DELIVERIES.filter((d) => ids.has(d.endpointId));
  },

  async signingSecret(tenantCode: string): Promise<SigningSecretDto | null> {
    return MOCK_SIGNING_SECRETS.find((s) => s.tenantCode === tenantCode) ?? null;
  }
};
