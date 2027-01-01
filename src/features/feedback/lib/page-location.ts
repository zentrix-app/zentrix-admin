import type { PageLocation } from '../api/types';
import { PAGE_PATH_MAX } from '../constants';

// Search text, emails and record ids stay out of the issue
const REPORTED_QUERY_KEYS = ['tab', 'status', 'view', 'source', 'date'] as const;
const REPORTED_VALUE_RE = /^[\w-]{1,20}$/;

export function toReportedPath(pathname: string, search: string): string {
  const params = new URLSearchParams(search);
  const reported = new URLSearchParams();
  for (const key of REPORTED_QUERY_KEYS) {
    const value = params.get(key);
    if (value && REPORTED_VALUE_RE.test(value)) reported.set(key, value);
  }
  const query = reported.toString();
  return (query ? `${pathname}?${query}` : pathname).slice(0, PAGE_PATH_MAX);
}

export function readPageLocation(): PageLocation {
  const { pathname, search } = window.location;
  return {
    path: toReportedPath(pathname, search),
    title: document.querySelector('h1')?.textContent?.trim() || pathname
  };
}
