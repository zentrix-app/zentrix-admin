'use client';

import * as React from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export interface DetailParam {
  id?: string;
  open: (id: string) => void;
  close: () => void;
  // Link that opens a row, or none, keeping the other query params
  hrefFor: (id?: string) => string;
}

/**
 * Selected row kept in the URL. As an overlay it adds a history entry, so the browser's Back closes it;
 * beside the list it only replaces the URL, because nothing opens.
 */
export function useDetailParam(param: string, overlay: boolean): DetailParam {
  const pathname = usePathname();
  const params = useSearchParams();
  const id = params.get(param) ?? undefined;
  // Whether the open overlay owns the current history entry
  const pushed = React.useRef(false);

  const hrefFor = React.useCallback(
    (next?: string) => {
      const query = new URLSearchParams(params);
      if (next) query.set(param, next);
      else query.delete(param);
      const text = query.toString();
      return text ? `${pathname}?${text}` : pathname;
    },
    [params, param, pathname]
  );

  const open = React.useCallback(
    (next: string) => {
      const push = overlay && !id;
      if (push) window.history.pushState(null, '', hrefFor(next));
      else window.history.replaceState(null, '', hrefFor(next));
      if (push) pushed.current = true;
    },
    [overlay, id, hrefFor]
  );

  const close = React.useCallback(() => {
    if (!id) return;
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, '', hrefFor());
    }
  }, [id, hrefFor]);

  // After the browser's own Back there is no entry left to go back over
  React.useEffect(() => {
    if (!id) pushed.current = false;
  }, [id]);

  return { id, open, close, hrefFor };
}

// Forgets a selected row that left the list, e.g. a request approved out of its tab
export function useCloseMissing({ id, close }: DetailParam, ready: boolean, exists: boolean) {
  React.useEffect(() => {
    if (id && ready && !exists) close();
  }, [id, ready, exists, close]);
}
