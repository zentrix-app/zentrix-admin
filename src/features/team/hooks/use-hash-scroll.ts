'use client';

import * as React from 'react';

// Scrolls to #id once the target renders (the page shows a skeleton first)
export function useHashScroll(id: string, ready: boolean) {
  React.useEffect(() => {
    if (!ready || window.location.hash !== `#${id}`) return;
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }, [id, ready]);
}
