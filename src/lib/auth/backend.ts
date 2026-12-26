import { SERVICE_CONFIGS } from '@/lib/gateway/constants';
import { DEFAULT_AUTH_BACKEND_URL, DEFAULT_AUTH_PREFIX } from './constants';

export const AUTH_BACKEND_BASE =
  (SERVICE_CONFIGS.AUTH.baseUrl || DEFAULT_AUTH_BACKEND_URL) +
  (SERVICE_CONFIGS.AUTH.prefix || DEFAULT_AUTH_PREFIX);
