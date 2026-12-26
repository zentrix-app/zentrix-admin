import { TICKET_PARAM } from '@/features/support/constants';
import { SupportView } from '@/features/support/components/support-view';
import { firstParam } from '@/features/tenants/routes';

interface SupportPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

// ?ticket= opens one conversation directly
export default async function SupportPage({ searchParams }: SupportPageProps) {
  return <SupportView initialTicketId={firstParam((await searchParams)[TICKET_PARAM])} />;
}
