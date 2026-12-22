import type { Page } from './base.service';

// Upper bound on pages pulled for a client-side list (500 rows each)
const MAX_PAGES = 20;

// Pulls every page of a paginated admin list, stopping at MAX_PAGES
export async function fetchAll<T>(load: (page: number) => Promise<Page<T>>): Promise<T[]> {
  const first = await load(1);
  const rest = await Promise.all(
    Array.from({ length: Math.min(first.totalPages, MAX_PAGES) - 1 }, (_, i) => load(i + 2))
  );
  return [first, ...rest].flatMap((p) => p.items);
}
