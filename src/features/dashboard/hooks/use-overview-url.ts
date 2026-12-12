'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { overviewHref, parseOverview } from '@/features/analytics/lib/url-state';
import type { OverviewState } from '@/features/analytics/view-presets';

export type HistoryMode = 'push' | 'replace';

// Reads view, range, KPI and filters from the URL; writes changes back without a server round trip
export function useOverviewUrl() {
  const params = useSearchParams();
  const parsed = React.useMemo(
    () => parseOverview(new URLSearchParams(params.toString())),
    [params]
  );
  const update = React.useCallback(
    (patch: Partial<OverviewState>, mode: HistoryMode = 'push') => {
      const href = overviewHref(parsed.viewId, parsed.base, { ...parsed.state, ...patch });
      if (mode === 'push') window.history.pushState(null, '', href);
      else window.history.replaceState(null, '', href);
    },
    [parsed]
  );
  return { ...parsed, update };
}
