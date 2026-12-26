import { LoadErrorNote } from '@/components/zentrix/load-error';
import { hasFailed, type QueryLike } from '@/lib/query-group';

type TenantsQuery = Pick<QueryLike, 'error' | 'isFetching' | 'refetch'> & { data?: unknown };

// Takes the query from its parent: a new observer would restart the failed request and loop the page
export function TenantsLoadNote({ query }: { query: TenantsQuery }) {
  if (!hasFailed(query)) return null;
  return <LoadErrorNote title='Không tải được danh sách sàn.' query={query} />;
}
