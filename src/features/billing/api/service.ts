import { platformApi } from '@/lib/services/platform.service';
import { toGenerateResult, toInvoice, toOverview, toPaymentBody, toShareCheck } from './mapper';
import type {
  BillingOverviewDto,
  GenerateResultDto,
  InvoiceDto,
  PaymentInput,
  RevenueShareCheckDto
} from './types';

const FIRST_PAGE = 1;

export const billingService = {
  async overview(months: number): Promise<BillingOverviewDto> {
    return toOverview(await platformApi.billingOverview(months));
  },

  // Totals and filters need the whole list, so every page is read
  async invoices(): Promise<InvoiceDto[]> {
    const first = await platformApi.invoices(FIRST_PAGE);
    const rest = await Promise.all(
      Array.from({ length: Math.max(0, first.totalPages - FIRST_PAGE) }, (_, i) =>
        platformApi.invoices(FIRST_PAGE + 1 + i)
      )
    );
    return [first, ...rest].flatMap((page) => page.items).map(toInvoice);
  },

  // Null when the backend sends no comparison
  async shareCheck(id: string): Promise<RevenueShareCheckDto | null> {
    const { revenue_share_check: check } = await platformApi.invoice(id);
    return check ? toShareCheck(check) : null;
  },

  async generate(month: string): Promise<GenerateResultDto> {
    return toGenerateResult(await platformApi.generateInvoices(month));
  },

  issue: (id: string) => platformApi.issueInvoice(id),

  void: (id: string) => platformApi.voidInvoice(id),

  recordPayment: (input: PaymentInput) =>
    platformApi.recordPayment(input.invoiceId, toPaymentBody(input))
};
