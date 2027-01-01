import { SERVICE_CONFIGS } from '@/lib/gateway/constants';
import {
  createProxyHandler,
  createRouteHandlers,
  type ProxyRouteHandler
} from '@/lib/gateway/generic-proxy';

const proxyHandler = createProxyHandler({
  ...SERVICE_CONFIGS.AUTH,
  prefix: `${SERVICE_CONFIGS.AUTH.prefix}/admin`,
  // Admin login only goes through /api/auth/*, which keeps the tokens in httpOnly cookies
  blockedPaths: ['/login', '/login/code', '/login/verify']
});

const handler: ProxyRouteHandler = async (req, context) => {
  const res = await proxyHandler(req, context);
  // Answers can carry a one-time password or TOTP secret
  res.headers.set('Cache-Control', 'no-store');
  return res;
};

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } = createRouteHandlers(handler);
