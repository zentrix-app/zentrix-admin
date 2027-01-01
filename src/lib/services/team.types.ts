// Raw /api/v1/auth/admin/* payloads (backend-go auth-svc)
export enum LoginMethod {
  PASSWORD = 'PASSWORD',
  EMAIL_CODE = 'EMAIL_CODE'
}

export interface CurrentAdminRaw {
  id: string;
  email: string;
  name: string | null;
  role: string;
  all_tenants: boolean;
  tenant_ids: string[] | null;
  // Only on /me; an older backend leaves it out
  login_method?: string;
}

export interface AdminAccountRaw extends CurrentAdminRaw {
  status: string;
  two_factor_enabled: boolean;
  last_login_at: string | null;
}

export interface AdminCredentialsRaw {
  admin: AdminAccountRaw;
  temporary_password: string;
  totp_uri: string;
}

export interface CreateAdminBody {
  email: string;
  name: string;
  role: string;
  all_tenants: boolean;
  tenant_ids: string[];
}

export type UpdateAdminBody = Partial<Omit<CreateAdminBody, 'email'> & { status: string }>;

export interface ChangePasswordBody {
  current_password: string;
  new_password: string;
  totp_code: string;
}

// One admin_audit_logs row from GET /api/v1/admin/audit-logs
export interface AuditLogRaw {
  id: string;
  admin_id: string | null;
  admin_email: string | null;
  admin_name: string | null;
  action: string;
  category: string;
  tenant_id: string | null;
  tenant_code: string | null;
  target_type: string;
  target_id: string;
  old_value: unknown;
  new_value: unknown;
  created_at: string;
}

export interface AuditLogParams {
  category?: string;
  admin_id?: string;
  tenant_id?: string;
  from?: string;
  to?: string;
  page?: number;
  page_size?: number;
}
