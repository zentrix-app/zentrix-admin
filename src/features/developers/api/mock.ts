// Sample developer settings; no API key / webhook backend exists yet
import {
  ApiKeyDto,
  ApiKeyStatus,
  ApiScope,
  SigningSecretDto,
  WebhookDeliveryDto,
  WebhookEndpointDto,
  WebhookEvent,
  WebhookStatus
} from './types';

export const MOCK_API_KEYS: ApiKeyDto[] = [
  {
    id: 'key_ex_1',
    tenantCode: 'exness',
    name: 'Backend đồng bộ lệnh',
    prefix: 'zx_live_9f3a',
    scopes: [ApiScope.TRADES_READ, ApiScope.COMMISSIONS_READ],
    createdAt: '2026-10-04',
    lastUsedAt: '2026-11-29T09:58:00',
    status: ApiKeyStatus.ACTIVE
  },
  {
    id: 'key_ex_2',
    tenantCode: 'exness',
    name: 'Payout worker',
    prefix: 'zx_live_41c7',
    scopes: [ApiScope.PAYOUTS_WRITE, ApiScope.MEMBERS_READ],
    createdAt: '2026-10-18',
    lastUsedAt: '2026-11-29T08:12:00',
    status: ApiKeyStatus.ACTIVE
  },
  {
    id: 'key_ex_3',
    tenantCode: 'exness',
    name: 'Thử nghiệm cũ',
    prefix: 'zx_live_07be',
    scopes: [ApiScope.TRADES_READ],
    createdAt: '2026-10-03',
    lastUsedAt: '2026-10-12T15:40:00',
    status: ApiKeyStatus.REVOKED
  },
  {
    id: 'key_sb_1',
    tenantCode: 'sanb',
    name: 'CRM nội bộ',
    prefix: 'zx_live_c2d8',
    scopes: [ApiScope.MEMBERS_READ, ApiScope.TRADES_READ],
    createdAt: '2026-10-22',
    lastUsedAt: '2026-11-28T21:05:00',
    status: ApiKeyStatus.ACTIVE
  }
];

export const MOCK_WEBHOOK_ENDPOINTS: WebhookEndpointDto[] = [
  {
    id: 'wh_ex_1',
    tenantCode: 'exness',
    url: 'https://api.exness-partner.example/hooks/zentrix',
    events: [WebhookEvent.TRADE_CREATED, WebhookEvent.COMMISSION_SETTLED],
    status: WebhookStatus.ACTIVE,
    successRate24h: 0.998,
    createdAt: '2026-10-05'
  },
  {
    id: 'wh_ex_2',
    tenantCode: 'exness',
    url: 'https://ops.exness-partner.example/payout-events',
    events: [WebhookEvent.WITHDRAWAL_CONFIRMED],
    status: WebhookStatus.FAILING,
    successRate24h: 0.82,
    createdAt: '2026-10-19'
  }
];

export const MOCK_WEBHOOK_DELIVERIES: WebhookDeliveryDto[] = [
  {
    id: 'dl_1',
    endpointId: 'wh_ex_1',
    event: WebhookEvent.TRADE_CREATED,
    httpStatus: 200,
    latencyMs: 142,
    at: '2026-11-29T10:09:12'
  },
  {
    id: 'dl_2',
    endpointId: 'wh_ex_2',
    event: WebhookEvent.WITHDRAWAL_CONFIRMED,
    httpStatus: 503,
    latencyMs: 3012,
    at: '2026-11-29T10:04:40'
  },
  {
    id: 'dl_3',
    endpointId: 'wh_ex_1',
    event: WebhookEvent.COMMISSION_SETTLED,
    httpStatus: 200,
    latencyMs: 188,
    at: '2026-11-29T09:30:02'
  },
  {
    id: 'dl_4',
    endpointId: 'wh_ex_2',
    event: WebhookEvent.WITHDRAWAL_CONFIRMED,
    httpStatus: 200,
    latencyMs: 264,
    at: '2026-11-29T09:12:55'
  },
  {
    id: 'dl_5',
    endpointId: 'wh_ex_1',
    event: WebhookEvent.TRADE_CREATED,
    httpStatus: 200,
    latencyMs: 131,
    at: '2026-11-29T09:01:17'
  },
  {
    id: 'dl_6',
    endpointId: 'wh_ex_2',
    event: WebhookEvent.WITHDRAWAL_CONFIRMED,
    httpStatus: 408,
    latencyMs: 10000,
    at: '2026-11-29T08:47:31'
  }
];

export const MOCK_SIGNING_SECRETS: SigningSecretDto[] = [
  { tenantCode: 'exness', tail: '3f9a', rotatedAt: '2026-10-05' }
];
