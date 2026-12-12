import { MembersView } from '@/features/members/components/members-view';
import { QUERY_PARAM } from '@/features/members/constants';

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// The ?q= prefill is read on the server so the view hydrates without a Suspense gap
export default async function AdminMembersPage({ searchParams }: PageProps) {
  const q = (await searchParams)[QUERY_PARAM];
  return <MembersView initialQuery={typeof q === 'string' ? q : ''} />;
}
