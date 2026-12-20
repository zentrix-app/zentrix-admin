export enum ApiKeyStatus {
  ACTIVE = 'ACTIVE',
  REVOKED = 'REVOKED'
}

export enum ApiScope {
  TRADES_READ = 'trades:read',
  MEMBERS_READ = 'members:read',
  COMMISSIONS_READ = 'commissions:read',
  PAYOUTS_WRITE = 'payouts:write',
  WEBHOOKS_MANAGE = 'webhooks:manage'
}

export enum WebhookEvent {
  TRADE_CREATED = 'trade.created',
  COMMISSION_SETTLED = 'commission.settled',
  WITHDRAWAL_CONFIRMED = 'withdrawal.confirmed',
  MEMBER_LINKED = 'member.linked',
  STATEMENT_PROCESSED = 'statement.processed'
}

export enum WebhookStatus {
  ACTIVE = 'ACTIVE',
  FAILING = 'FAILING',
  DISABLED = 'DISABLED'
}

export interface ApiKeyDto {
  id: string;
  tenantCode: string;
  name: string;
  // Visible part only; the full secret is never stored client-side
  prefix: string;
  scopes: ApiScope[];
  createdAt: string;
  lastUsedAt?: string;
  status: ApiKeyStatus;
}

export interface WebhookEndpointDto {
  id: string;
  tenantCode: string;
  url: string;
  events: WebhookEvent[];
  status: WebhookStatus;
  // 0..1 over the last 24 hours; undefined when nothing was sent
  successRate24h?: number;
  createdAt: string;
}

export interface WebhookDeliveryDto {
  id: string;
  endpointId: string;
  event: WebhookEvent;
  httpStatus: number;
  latencyMs: number;
  // ISO timestamp
  at: string;
}

export interface SigningSecretDto {
  tenantCode: string;
  // Last characters shown in the masked value
  tail: string;
  rotatedAt: string;
}
