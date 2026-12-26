import { ReconciliationView } from '@/features/reconciliation/components/reconciliation-view';
import { DATE_PARAM } from '@/features/reconciliation/constants';
import { firstParam } from '@/features/tenants/routes';
import { isDay } from '@/lib/utc-day';

interface ReconciliationPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ReconciliationPage({ searchParams }: ReconciliationPageProps) {
  const date = firstParam((await searchParams)[DATE_PARAM]);
  const initialDate = isDay(date) ? date : undefined;
  // The key restarts the page when a notice opens another day
  return <ReconciliationView key={initialDate ?? 'latest'} initialDate={initialDate} />;
}
