// Raw /api/v1/admin/partner/:tenantId payloads (backend-go partner-svc)
export interface PartnerKeyRaw {
  id: string;
  name: string;
  prefix: string;
  scopes: string[] | null;
  created_at: string;
  last_used_at: string | null;
  status: string;
}

export interface PartnerEndpointRaw {
  id: string;
  url: string;
  events: string[] | null;
  status: string;
  // 0..1, null when nothing was sent in the last 24 hours
  success_rate_24h: number | null;
  created_at: string;
  secret_rotated_at: string;
}

export interface PartnerDeliveryRaw {
  id: string;
  endpoint_id: string;
  event: string;
  status: string;
  http_status: number | null;
  latency_ms: number | null;
  attempts: number;
  error: string;
  created_at: string;
  delivered_at: string | null;
}

export interface CreateKeyBody {
  name: string;
  scopes: string[];
}

export interface EndpointBody {
  url: string;
  events: string[];
}

export type UpdateEndpointBody = Partial<EndpointBody & { enabled: boolean }>;
