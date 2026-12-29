import { useQuery } from '@tanstack/react-query';
import { PLATFORM_KEY, usePlatformMutation } from '@/features/subscriptions/api/queries';
import { OVERVIEW_MONTHS } from '../constants';
import { billingService } from './service';
import { EmailDelivery, type InvoiceDto } from './types';

const EMAIL_POLL_MS = 10_000;

export const billingKeys = {
  all: [...PLATFORM_KEY, 'billing'] as const,
  overview: () => [...billingKeys.all, 'overview'] as const,
  invoices: () => [...billingKeys.all, 'invoices'] as const,
  shareCheck: (id: string) => [...billingKeys.all, 'share-check', id] as const,
  email: (number: string, recipient: string) =>
    [...billingKeys.all, 'email', number, recipient] as const
};

// Super admins only; the backend refuses operators
export function useBillingOverview(enabled: boolean) {
  return useQuery({
    queryKey: billingKeys.overview(),
    queryFn: () => billingService.overview(OVERVIEW_MONTHS),
    enabled
  });
}

export function useInvoices() {
  return useQuery({
    queryKey: billingKeys.invoices(),
    queryFn: () => billingService.invoices()
  });
}

// Trades can change at any time, so every opening of an invoice asks again
export function useShareCheck(invoiceId: string) {
  return useQuery({
    queryKey: billingKeys.shareCheck(invoiceId),
    queryFn: () => billingService.shareCheck(invoiceId),
    staleTime: 0
  });
}

// Super admins only, like the email history it reads
export function useInvoiceEmail(invoice: InvoiceDto, recipient: string) {
  return useQuery({
    queryKey: billingKeys.email(invoice.number, recipient),
    queryFn: () => billingService.emailDelivery(invoice, recipient),
    staleTime: 0,
    refetchInterval: ({ state }) => state.data === EmailDelivery.PENDING && EMAIL_POLL_MS
  });
}

export const useGenerateInvoices = () => usePlatformMutation(billingService.generate);

export const useIssueInvoice = () => usePlatformMutation(billingService.issue);

export const useVoidInvoice = () => usePlatformMutation(billingService.void);

export const useRecordPayment = () => usePlatformMutation(billingService.recordPayment);
