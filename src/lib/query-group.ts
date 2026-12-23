// The parts of a query result a screen needs to tell "failed" from "empty"
export interface QueryLike {
  data: unknown;
  error: unknown;
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => unknown;
}

// Failed with nothing to show; a failed background refresh keeps the old data on screen
export const hasFailed = (query: { data?: unknown; error: unknown }): boolean =>
  !!query.error && query.data === undefined;

// Several queries behind one screen: any failure fails the group, a retry repeats only what failed
export function queryGroup(queries: QueryLike[]) {
  const failed = queries.filter(hasFailed);
  return {
    isLoading: queries.some((q) => q.isLoading),
    isFetching: queries.some((q) => q.isFetching),
    error: failed[0]?.error,
    refetch: () => Promise.all(failed.map((q) => q.refetch()))
  };
}
