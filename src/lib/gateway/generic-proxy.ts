import { NextRequest, NextResponse } from 'next/server';
import { ServiceConfig } from './constants';
import { clientHeaders } from './client-headers';
import { rejectBodyType, rejectForeignOrigin } from './request-guard';
import { errorResponse, successResponse } from './response';
import { buildUpstreamTarget } from './upstream-url';
import { ADMIN_ACCESS_COOKIE } from '@/lib/auth/constants';
import { isEnded } from '@/lib/auth/ended-sessions';

const FORWARDED_HEADERS = ['content-type', 'x-broker-slug', 'x-signature', 'x-timestamp'];

const MULTIPART_TYPE = 'multipart/form-data';

export type ProxyRouteContext = {
  params: Promise<{ path: string[] }>;
};

export type ProxyRouteHandler = (
  req: NextRequest,
  context: ProxyRouteContext
) => Promise<NextResponse>;

/**
 * Creates a generic proxy handler function for a specific microservice configuration.
 */
export function createProxyHandler(config: ServiceConfig): ProxyRouteHandler {
  return async function proxyHandler(
    req: NextRequest,
    context: ProxyRouteContext
  ): Promise<NextResponse> {
    const foreign = rejectForeignOrigin(req);
    if (foreign) return foreign;

    if (!config.baseUrl) {
      return errorResponse(`Service ${config.name} is not configured`, 503, 'SERVICE_UNAVAILABLE');
    }

    const { path } = await context.params;
    const target = buildUpstreamTarget(config, path ?? [], req.nextUrl.searchParams);
    if (!target) return errorResponse('Invalid path segment', 400, 'BAD_REQUEST');
    // The target is verified after URL parsing, so this is the path the backend will route
    if (config.blockedPaths?.includes(target.path.toLowerCase())) {
      return errorResponse('Endpoint not found', 404, 'NOT_FOUND');
    }

    // Build forwarded headers
    const headers = new Headers(clientHeaders(req.headers));
    for (const key of FORWARDED_HEADERS) {
      const value = req.headers.get(key);
      if (value) headers.set(key, value);
    }

    // Inject Admin JWT from the httpOnly cookie only; client-supplied Authorization is ignored.
    const accessToken = req.cookies.get(ADMIN_ACCESS_COOKIE)?.value;
    if (!accessToken || isEnded(accessToken)) {
      return errorResponse('Chưa đăng nhập quản trị', 401, 'UNAUTHORIZED');
    }
    headers.set('Authorization', `Bearer ${accessToken}`);

    // Inject Service API Key if defined
    if (config.apiKeyHeader && config.apiKey) {
      headers.set(config.apiKeyHeader, config.apiKey);
    }

    // Prepare body for non-GET/HEAD methods
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    let body: BodyInit | undefined;
    if (hasBody) {
      try {
        // Raw bytes: decoding as text would corrupt non-UTF-8 multipart uploads
        const bytes = await req.arrayBuffer();
        if (bytes.byteLength > 0) body = bytes;
      } catch {
        return errorResponse('Unable to read request body', 400, 'BAD_REQUEST');
      }
    }

    const accepted = config.uploadPaths?.includes(target.path) ? MULTIPART_TYPE : undefined;
    const badType = rejectBodyType(req, !!body, accepted);
    if (badType) return badType;

    try {
      const upstream = await fetch(target.url.href, {
        method: req.method,
        headers,
        body,
        ...(hasBody && ({ duplex: 'half' } as RequestInit))
      });

      // A 204 cannot carry a body, so building one below would throw
      if (upstream.status === 204) return new NextResponse(null, { status: 204 });

      const contentType = upstream.headers.get('content-type') ?? '';

      // Files and images pass through byte for byte; without a word from upstream nothing may store them
      if (!contentType.includes('application/json')) {
        return new NextResponse(upstream.body, {
          status: upstream.status,
          headers: {
            'Content-Type': contentType || 'text/plain',
            'Cache-Control': upstream.headers.get('cache-control') ?? 'no-store',
            'X-Content-Type-Options': 'nosniff'
          }
        });
      }

      const json = await upstream.json().catch(() => null);

      if (!upstream.ok) {
        const message =
          json?.message ||
          json?.error?.message ||
          (typeof json?.error === 'string' ? json.error : undefined) ||
          `Upstream service returned status ${upstream.status}`;
        return errorResponse(message, upstream.status, json?.code);
      }

      // Check if upstream already formatted response as { success: true/false, ... }
      if (json && typeof json === 'object' && 'success' in json) {
        // Keeps no-store on responses that carry one-time secrets
        const cacheControl = upstream.headers.get('cache-control');
        return NextResponse.json(json, {
          status: upstream.status,
          ...(cacheControl && { headers: { 'Cache-Control': cacheControl } })
        });
      }

      return successResponse(json, upstream.status);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gateway Proxy connection error';
      return errorResponse(message, 502, 'BAD_GATEWAY');
    }
  };
}

/**
 * Creates standardized Next.js App Router HTTP method handlers for a proxy handler.
 */
export function createRouteHandlers(handler: ProxyRouteHandler) {
  return {
    GET: handler,
    POST: handler,
    PUT: handler,
    PATCH: handler,
    DELETE: handler,
    OPTIONS: async () => new NextResponse(null, { status: 204 })
  };
}
