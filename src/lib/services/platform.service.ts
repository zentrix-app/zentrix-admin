import { ADMIN_MAX_PAGE_SIZE } from './admin.service';
import { BaseService, type Page } from './base.service';
import type {
  BillingOverviewRaw,
  FeatureFlagRaw,
  GenerateInvoicesRaw,
  InvoiceRaw,
  PaymentBody,
  PlanBody,
  PlanRaw,
  SubscriptionBody,
  SubscriptionRaw,
  UsageRaw
} from './platform.types';
import type { SystemStatusRaw } from './system.types';
import type { AuditLogParams, AuditLogRaw } from './team.types';

const seg = encodeURIComponent;

// System status, audit log, plans, subscriptions, usage, billing and flags: /api/v1/admin/*
export class PlatformApiService extends BaseService {
  constructor() {
    super('/api/admin');
  }

  system(): Promise<SystemStatusRaw> {
    return this.get('/system');
  }

  auditLogs(params: AuditLogParams): Promise<Page<AuditLogRaw>> {
    return this.getPage('/audit-logs', { ...params });
  }

  plans(): Promise<PlanRaw[] | null> {
    return this.get('/plans');
  }

  createPlan(body: PlanBody): Promise<unknown> {
    return this.post('/plans', body);
  }

  updatePlan(id: string, body: Partial<PlanBody>): Promise<unknown> {
    return this.patch(`/plans/${seg(id)}`, body);
  }

  archivePlan(id: string): Promise<unknown> {
    return this.delete(`/plans/${seg(id)}`);
  }

  subscriptions(): Promise<SubscriptionRaw[] | null> {
    return this.get('/subscriptions');
  }

  saveSubscription(tenantId: string, body: SubscriptionBody): Promise<unknown> {
    return this.put(`/subscriptions/${seg(tenantId)}`, body);
  }

  cancelSubscription(tenantId: string): Promise<unknown> {
    return this.delete(`/subscriptions/${seg(tenantId)}`);
  }

  usage(month: string): Promise<UsageRaw[] | null> {
    return this.get('/usage', { month });
  }

  billingOverview(months: number): Promise<BillingOverviewRaw> {
    return this.get('/billing/overview', { months });
  }

  invoices(page: number): Promise<Page<InvoiceRaw>> {
    return this.getPage('/invoices', { page, page_size: ADMIN_MAX_PAGE_SIZE });
  }

  invoice(id: string): Promise<InvoiceRaw> {
    return this.get(`/invoices/${seg(id)}`);
  }

  generateInvoices(month: string): Promise<GenerateInvoicesRaw> {
    return this.post('/invoices/generate', { month });
  }

  // emailed is false when the tenant has no billing email
  issueInvoice(id: string): Promise<{ emailed: boolean }> {
    return this.post(`/invoices/${seg(id)}/send`);
  }

  voidInvoice(id: string): Promise<unknown> {
    return this.post(`/invoices/${seg(id)}/void`);
  }

  recordPayment(id: string, body: PaymentBody): Promise<unknown> {
    return this.post(`/invoices/${seg(id)}/payments`, body);
  }

  featureFlags(): Promise<FeatureFlagRaw[] | null> {
    return this.get('/feature-flags');
  }

  setFlag(key: string, enabled: boolean): Promise<unknown> {
    return this.patch(`/feature-flags/${seg(key)}`, { enabled });
  }

  setFlagOverride(key: string, tenantId: string, enabled: boolean): Promise<unknown> {
    return this.put(`/feature-flags/${seg(key)}/overrides/${seg(tenantId)}`, { enabled });
  }

  clearFlagOverride(key: string, tenantId: string): Promise<unknown> {
    return this.delete(`/feature-flags/${seg(key)}/overrides/${seg(tenantId)}`);
  }
}

export const platformApi = new PlatformApiService();
