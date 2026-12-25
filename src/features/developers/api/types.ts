export enum ApiKeyStatus {
  ACTIVE = 'ACTIVE',
  REVOKED = 'REVOKED'
}

// Read only: no key can move money
export enum ApiScope {
  TRADES_READ = 'trades:read',
  MEMBERS_READ = 'members:read',
  COMMISSIONS_READ = 'commissions:read',
  WITHDRAWALS_READ = 'withdrawals:read'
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

export enum DeliveryStatus {
  PENDING = 'PENDING',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED'
}

export interface ApiKeyDto {
  id: string;
  name: string;
  // Visible part only; the full key is shown once at creation
  prefix: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt?: string;
  status: ApiKeyStatus;
}

export interface WebhookEndpointDto {
  id: string;
  url: string;
  events: WebhookEvent[];
  status: WebhookStatus;
  // 0..1 over the last 24 hours; undefined when nothing was sent
  successRate24h?: number;
  secretRotatedAt: string;
}

export interface WebhookDeliveryDto {
  id: string;
  endpointId: string;
  // One of WebhookEvent, or webhook.test
  event: string;
  status: DeliveryStatus;
  httpStatus?: number;
  latencyMs?: number;
  attempts: number;
  error?: string;
  createdAt: string;
}

export interface EndpointInput {
  url: string;
  events: WebhookEvent[];
}

export interface UpdateEndpointInput extends Partial<EndpointInput> {
  id: string;
  enabled?: boolean;
}
