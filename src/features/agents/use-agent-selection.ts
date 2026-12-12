'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { AGENT_PARAM } from './constants';

// Selected agent lives in ?agent= so the detail panel is linkable
export function useAgentSelection() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const selectedId = params.get(AGENT_PARAM);

  const hrefFor = React.useCallback(
    (id: string) => `${pathname}?${new URLSearchParams({ [AGENT_PARAM]: id })}`,
    [pathname]
  );
  const select = React.useCallback(
    (id: string) => router.replace(hrefFor(id), { scroll: false }),
    [router, hrefFor]
  );
  const clear = React.useCallback(
    () => router.replace(pathname, { scroll: false }),
    [router, pathname]
  );

  return { selectedId, hrefFor, select, clear };
}

const PHONE_QUERY = '(max-width: 760px)';

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(PHONE_QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

// Phone width per the canvas breakpoint; false during SSR
export function useIsPhone(): boolean {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false
  );
}
