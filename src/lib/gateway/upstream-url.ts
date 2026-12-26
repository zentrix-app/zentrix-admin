import type { ServiceConfig } from './constants';

// IDs, codes, flag keys and tickets; "%", control characters and a leading dot never pass
const SAFE_SEGMENT = /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/;

export interface UpstreamTarget {
  url: URL;
  // Final path below the service prefix, e.g. "/reports/csv"
  path: string;
}

// Null when the parsed URL would not be exactly the requested path below the service prefix
export function buildUpstreamTarget(
  config: ServiceConfig,
  segments: string[],
  query: URLSearchParams
): UpstreamTarget | null {
  if (!segments.every((segment) => SAFE_SEGMENT.test(segment))) return null;
  const base = new URL(config.baseUrl);
  const root = `${base.pathname.replace(/\/$/, '')}${config.prefix ?? ''}`;
  const path = segments.map((segment) => `/${encodeURIComponent(segment)}`).join('');
  const url = new URL(`${base.origin}${root}${path}`);
  if (url.origin !== base.origin || url.pathname !== (`${root}${path}` || '/')) return null;
  url.search = query.toString();
  return { url, path };
}
