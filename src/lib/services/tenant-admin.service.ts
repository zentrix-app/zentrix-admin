import { BaseService } from './base.service';

// Raw GET /auth/admin/tenants/:id/connection; secrets are only reported as present or not
export interface TenantConnectionRaw {
  sso: {
    issuer: string | null;
    client_id: string | null;
    has_secret: boolean;
    // Absent on a backend older than the setup checklist
    redirect_uris?: string[];
    redirect_shared_with?: string[];
  };
  webhook: { url_path: string; has_secret: boolean };
  statement: { url: string | null; has_token: boolean };
  enabled: boolean;
  updated_at: string | null;
}

export interface TenantSsoBody {
  sso_issuer?: string;
  sso_client_id?: string;
  sso_client_secret?: string;
}

export interface CreateTenantBody {
  code: string;
  name: string;
}

export interface UpdateTenantBody extends TenantSsoBody {
  name?: string;
  status?: string;
  billing_email?: string;
}

export interface UpdateConnectionBody {
  statement_url?: string;
  statement_token?: string;
  enabled?: boolean;
}

const tenantPath = (id: string) => `/tenants/${encodeURIComponent(id)}`;

// Tenant administration: /api/v1/auth/admin/tenants
export class TenantAdminService extends BaseService {
  constructor() {
    super('/api/auth/admin');
  }

  create(body: CreateTenantBody): Promise<unknown> {
    return this.post('/tenants', body);
  }

  update(id: string, body: UpdateTenantBody): Promise<unknown> {
    return this.patch(tenantPath(id), body);
  }

  // Tests the saved SSO settings against the broker; nobody is signed in
  checkSso(id: string): Promise<{ result: string }> {
    return this.post(`${tenantPath(id)}/sso/check`);
  }

  connection(id: string): Promise<TenantConnectionRaw> {
    return this.get(`${tenantPath(id)}/connection`);
  }

  updateConnection(id: string, body: UpdateConnectionBody): Promise<unknown> {
    return this.put(`${tenantPath(id)}/connection`, body);
  }

  // The backend returns the new secret this once and never again
  rotateWebhookSecret(id: string): Promise<{ webhook_secret: string }> {
    return this.post(`${tenantPath(id)}/connection/webhook-secret`);
  }
}

export const tenantAdminService = new TenantAdminService();
