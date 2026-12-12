'use client';

import * as React from 'react';

const TICK_MS = 60_000;

// Current time refreshed every minute so wait durations stay live
export function useNow(): Date {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), TICK_MS);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}
