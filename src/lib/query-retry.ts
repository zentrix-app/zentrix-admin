import { isServer } from '@tanstack/react-query';
import { ApiError } from '@/lib/services/base.service';

const MAX_RETRIES = 3;
// Asking again never grants access
const DENIED = new Set([401, 403]);

export const isAccessDenied = (err: unknown): boolean =>
  err instanceof ApiError && DENIED.has(err.statusCode);

// Same limits as the TanStack defaults (none on the server), minus answers a retry cannot change
export const retryUpTo =
  (limit: number, onServer = isServer) =>
  (failureCount: number, err: Error): boolean =>
    !onServer && !isAccessDenied(err) && failureCount < limit;

export const defaultRetry = retryUpTo(MAX_RETRIES);
