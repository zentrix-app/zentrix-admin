import type { Page } from './base.service';

// Upper bound on pages pulled for a client-side list (500 rows each)
const MAX_PAGES = 20;

export interface FetchedAll<T> {
  items: T[];
  // Rows the backend holds; more than items.length when the page cap cut the list
  total: number;
}

export const isTruncated = (list?: FetchedAll<unknown>): boolean =>
  !!list && list.total > list.items.length;

// Pulls every page of a paginated admin list; rows shifted across pages mid-fetch are kept once
export async function fetchAll<T>(
  load: (page: number) => Promise<Page<T>>,
  keyOf: (row: T) => string
): Promise<FetchedAll<T>> {
  const first = await load(1);
  const rest = await Promise.all(
    Array.from({ length: Math.min(first.totalPages, MAX_PAGES) - 1 }, (_, i) => load(i + 2))
  );
  const byKey = new Map<string, T>();
  for (const row of [first, ...rest].flatMap((p) => p.items)) byKey.set(keyOf(row), row);
  return { items: [...byKey.values()], total: first.total };
}
