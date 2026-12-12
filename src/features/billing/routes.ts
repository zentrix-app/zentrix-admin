import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { InvoiceStatus } from './api/types';

export const BILLING_STATUS_PARAM = 'status';

const STATUS_BY_PARAM = new Map<string, InvoiceStatus>(
  Object.values(InvoiceStatus).map((s) => [s, s])
);

export const parseStatusParam = (value?: string): InvoiceStatus | undefined =>
  value ? STATUS_BY_PARAM.get(value) : undefined;

// Billing page, optionally pre-filtered by invoice status
export const billingHref = (status?: InvoiceStatus): string =>
  status ? `${ADMIN_ROUTES.billing}?${BILLING_STATUS_PARAM}=${status}` : ADMIN_ROUTES.billing;
