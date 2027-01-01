import type { Query, QueryCache } from '@tanstack/react-query';

// On screen with old figures: the last refresh failed, or waits for the network
export const isStaleOnScreen = (query: Query): boolean =>
  query.state.data !== undefined &&
  (query.state.status === 'error' || query.state.fetchStatus === 'paused') &&
  query.isActive();

// When the oldest of those figures was read, in ms; undefined while everything on screen is up to date
export function staleSince(cache: QueryCache): number | undefined {
  const times = cache.findAll({ predicate: isStaleOnScreen }).map((q) => q.state.dataUpdatedAt);
  return times.length ? Math.min(...times) : undefined;
}
