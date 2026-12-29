'use client';

import * as React from 'react';

// Page number of a server-paged list; a new tenant scope starts from its first page
export function useScopedPage(scope: string): [number, (page: number) => void] {
  const [paging, setPaging] = React.useState({ scope, page: 1 });
  return [paging.scope === scope ? paging.page : 1, (page) => setPaging({ scope, page })];
}
