import { MOCK_INVOICES } from './mock';
import {
  BILLING_AS_OF,
  BILLING_MONTHS,
  MOCK_MRR_SEGMENTS,
  MOCK_PAYMENT_METHODS,
  MOCK_REVENUE_SHARE
} from './mock-history';
import { BillingOverviewDto, InvoiceDto } from './types';

// No billing API in the backend yet; resolves sample data derived from subscriptions
export const billingService = {
  async overview(): Promise<BillingOverviewDto> {
    return {
      asOf: BILLING_AS_OF,
      months: BILLING_MONTHS,
      segments: MOCK_MRR_SEGMENTS,
      revenueShare: MOCK_REVENUE_SHARE,
      paymentMethods: MOCK_PAYMENT_METHODS
    };
  },

  async invoices(): Promise<InvoiceDto[]> {
    return MOCK_INVOICES;
  }
};
