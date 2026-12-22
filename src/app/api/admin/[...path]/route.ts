import { SERVICE_CONFIGS } from '@/lib/gateway/constants';
import { createProxyHandler, createRouteHandlers } from '@/lib/gateway/generic-proxy';

const handler = createProxyHandler(SERVICE_CONFIGS.ADMIN);
export const { GET, OPTIONS } = createRouteHandlers(handler);
