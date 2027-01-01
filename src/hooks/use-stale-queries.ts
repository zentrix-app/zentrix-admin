'use client';

import * as React from 'react';
import { notifyManager, useIsFetching, useQueryClient } from '@tanstack/react-query';
import { isStaleOnScreen, staleSince } from '@/lib/stale-queries';

const noneOnServer = () => undefined;

// Every query on screen that could not be refreshed, whichever component asked for it
export function useStaleQueries() {
  const client = useQueryClient();
  const cache = client.getQueryCache();
  const since = React.useSyncExternalStore(
    React.useCallback((onChange) => cache.subscribe(notifyManager.batchCalls(onChange)), [cache]),
    () => staleSince(cache),
    noneOnServer
  );
  const isRetrying = useIsFetching({ predicate: isStaleOnScreen }) > 0;
  const retry = () => void client.refetchQueries({ predicate: isStaleOnScreen });
  return { since, isRetrying, retry };
}
