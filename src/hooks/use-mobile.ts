import * as React from 'react';

// Same edges as Tailwind's max-[760px] and max-[1180px]
const PHONE_QUERY = '(width < 760px)';
const STACKED_QUERY = '(width < 1180px)';

// Server and hydration render as desktop, then the client syncs to the real width
function useMediaQuery(query: string): boolean {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query]
  );
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}

export const useIsMobile = (): boolean => useMediaQuery(PHONE_QUERY);

// Two-column screens stack here, so a detail column would land below its list
export const useIsStacked = (): boolean => useMediaQuery(STACKED_QUERY);
