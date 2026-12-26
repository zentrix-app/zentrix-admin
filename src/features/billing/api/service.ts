import { emailService } from '@/features/emails/api/service';
import { EmailStatus } from '@/features/emails/api/types';
import { platformApi } from '@/lib/services/platform.service';
import { toGenerateResult, toInvoice, toOverview, toPaymentBody, toShareCheck } from './mapper';
import {
  EmailDelivery,
  type BillingOverviewDto,
  type GenerateResultDto,
  type InvoiceDto,
  type PaymentInput,
  type RevenueShareCheckDto
} from './types';

const FIRST_PAGE = 1;
const INVOICE_TEMPLATE = 'INVOICE_ISSUED';
// One address gets one invoice a month, so this reaches back years
const EMAIL_LOOKBACK = 100;
// Emails leave through a queue after the invoice is issued
const EMAIL_DELAY_MS = 10 * 60_000;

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

  // Whether the invoice also went out by email
  async issue(id: string): Promise<boolean> {
    return (await platformApi.issueInvoice(id)).emailed;
  },

  // The email subject carries the invoice number; invoices themselves do not record the email
  async emailDelivery(
    { number, issuedAt }: Pick<InvoiceDto, 'number' | 'issuedAt'>,
    recipient: string
  ): Promise<EmailDelivery> {
    const { items } = await emailService.logs(
      { template: INVOICE_TEMPLATE, search: recipient },
      FIRST_PAGE,
      EMAIL_LOOKBACK
    );
    const attempts = items.filter((log) => !log.isTest && log.subject.includes(number));
    if (!attempts.length) {
      const fresh = !!issuedAt && Date.now() - Date.parse(issuedAt) < EMAIL_DELAY_MS;
      return fresh ? EmailDelivery.PENDING : EmailDelivery.NOT_FOUND;
    }
    return attempts.some((log) => log.status === EmailStatus.SENT)
      ? EmailDelivery.SENT
      : EmailDelivery.FAILED;
  },

  void: (id: string) => platformApi.voidInvoice(id),

  recordPayment: (input: PaymentInput) =>
    platformApi.recordPayment(input.invoiceId, toPaymentBody(input))
};
