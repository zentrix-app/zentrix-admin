import { BillingView } from '@/features/billing/components/billing-view';
import { BILLING_STATUS_PARAM, parseStatusParam } from '@/features/billing/routes';
import { firstParam } from '@/features/tenants/routes';

interface BillingPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function BillingPage({ searchParams }: BillingPageProps) {
  const query = await searchParams;
  const status = parseStatusParam(firstParam(query[BILLING_STATUS_PARAM]));
  // The key restarts the filters when a link opens another status
  return <BillingView key={status ?? 'all'} initialStatus={status} />;
}
