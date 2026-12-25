import { enumLookup } from '@/lib/enum-lookup';
import type {
  PartnerDeliveryRaw,
  PartnerEndpointRaw,
  PartnerKeyRaw
} from '@/lib/services/partner.types';
import {
  ApiKeyStatus,
  DeliveryStatus,
  WebhookEvent,
  WebhookStatus,
  type ApiKeyDto,
  type WebhookDeliveryDto,
  type WebhookEndpointDto
} from './types';

const ENDPOINT_STATUSES = enumLookup(WebhookStatus);
const DELIVERY_STATUSES = enumLookup(DeliveryStatus);
const EVENTS = enumLookup(WebhookEvent);

export const toApiKey = (raw: PartnerKeyRaw): ApiKeyDto => ({
  id: raw.id,
  name: raw.name,
  prefix: raw.prefix,
  scopes: raw.scopes ?? [],
  createdAt: raw.created_at,
  lastUsedAt: raw.last_used_at ?? undefined,
  status: raw.status === ApiKeyStatus.ACTIVE ? ApiKeyStatus.ACTIVE : ApiKeyStatus.REVOKED
});

export const toEndpoint = (raw: PartnerEndpointRaw): WebhookEndpointDto => ({
  id: raw.id,
  url: raw.url,
  events: (raw.events ?? []).flatMap((e) => EVENTS.get(e) ?? []),
  // An unknown status must not read as healthy
  status: ENDPOINT_STATUSES.get(raw.status) ?? WebhookStatus.FAILING,
  successRate24h: raw.success_rate_24h ?? undefined,
  secretRotatedAt: raw.secret_rotated_at
});

export const toDelivery = (raw: PartnerDeliveryRaw): WebhookDeliveryDto => ({
  id: raw.id,
  endpointId: raw.endpoint_id,
  event: raw.event,
  status: DELIVERY_STATUSES.get(raw.status) ?? DeliveryStatus.PENDING,
  httpStatus: raw.http_status ?? undefined,
  latencyMs: raw.latency_ms ?? undefined,
  attempts: raw.attempts,
  error: raw.error || undefined,
  createdAt: raw.created_at
});
