import type {
  AdminActivityRaw,
  AdminAgentRaw,
  AdminAnalyticsRaw,
  AdminBrokerTreeRaw,
  AdminListParams,
  AdminMemberRaw,
  AdminStatementRaw,
  AdminTenantRaw,
  AdminTradeRaw,
  AdminUnownedAccountRaw,
  AdminWithdrawalRaw,
  AdminWithdrawalSummaryRaw
} from './admin.types';
import { BaseService, type Page } from './base.service';

// Largest page the backend serves; admin lists load in one go up to this size
export const ADMIN_MAX_PAGE_SIZE = 500;

const params = (p?: AdminListParams) => (p ? { ...p } : undefined);

// Read-only views over broker data: GET /api/v1/admin/*
export class AdminService extends BaseService {
  constructor() {
    super('/api/admin');
  }

  tenants(days?: number): Promise<AdminTenantRaw[]> {
    return this.get('/tenants', { days });
  }

  tenant(id: string, days?: number): Promise<AdminTenantRaw> {
    return this.get(`/tenants/${encodeURIComponent(id)}`, { days });
  }

  brokerTree(tenantId: string): Promise<AdminBrokerTreeRaw> {
    return this.get(`/tenants/${encodeURIComponent(tenantId)}/broker-tree`);
  }

  members(p?: AdminListParams): Promise<Page<AdminMemberRaw>> {
    return this.getPage('/members', params(p));
  }

  unownedAccounts(p?: AdminListParams): Promise<Page<AdminUnownedAccountRaw>> {
    return this.getPage('/trading-accounts/unowned', params(p));
  }

  trades(p?: AdminListParams): Promise<Page<AdminTradeRaw>> {
    return this.getPage('/trades', params(p));
  }

  withdrawals(p?: AdminListParams): Promise<Page<AdminWithdrawalRaw>> {
    return this.getPage('/withdrawals', params(p));
  }

  withdrawalSummary(tenantId?: string): Promise<AdminWithdrawalSummaryRaw[]> {
    return this.get('/withdrawals/summary', { tenant_id: tenantId });
  }

  statements(p?: AdminListParams): Promise<Page<AdminStatementRaw>> {
    return this.getPage('/statements', params(p));
  }

  analytics(): Promise<AdminAnalyticsRaw> {
    return this.get('/analytics');
  }

  agents(p?: Pick<AdminListParams, 'tenant_id' | 'from' | 'to'>): Promise<AdminAgentRaw[]> {
    return this.get('/agents', params(p));
  }

  activity(minutes?: number): Promise<AdminActivityRaw> {
    return this.get('/activity', { minutes });
  }
}

export const adminService = new AdminService();
