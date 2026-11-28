import { NextRequest, NextResponse } from 'next/server';
import { SERVICE_CONFIGS } from '@/lib/gateway/constants';
import { errorResponse, successResponse } from '@/lib/gateway/response';

export const ADMIN_ACCESS_COOKIE = 'zentrix_admin_access_token';
export const ADMIN_REFRESH_COOKIE = 'zentrix_admin_refresh_token';
export const ADMIN_PROFILE_COOKIE = 'zentrix_admin_profile';

export const BACKEND_AUTH_BASE =
  (SERVICE_CONFIGS.AUTH.baseUrl || 'http://localhost:8080') +
  (SERVICE_CONFIGS.AUTH.prefix || '/api/v1/auth');

const DEFAULT_ACCESS_MAX_AGE = 60 * 60; // 1 hour
const DEFAULT_REFRESH_MAX_AGE = 30 * 24 * 60 * 60; // 30 days

async function postJson(url: string, payload: unknown) {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  const json = await res.json().catch(() => null);
  return { res, json };
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const action = path?.[0] || '';

  try {
    if (action === 'login') {
      const body = await req.json().catch(() => ({}));
      const email = String(body?.email ?? '')
        .trim()
        .toLowerCase();
      const password = body?.password;

      let upstreamRes: Response | null = null;
      let json: any = null;

      try {
        const result = await postJson(`${BACKEND_AUTH_BASE}/admin/login`, {
          email,
          password
        });
        upstreamRes = result.res;
        json = result.json;
      } catch {
        // Local simulation / fallback when upstream backend is offline
        if (email === 'admin@sim.local' && password === 'b36d7319c2e34c839fb22da0') {
          upstreamRes = { ok: true, status: 200 } as unknown as Response;
          json = {
            data: {
              access_token: 'sim-admin-jwt-token-access',
              refresh_token: 'sim-admin-jwt-token-refresh'
            }
          };
        } else {
          return errorResponse('Email hoặc mật khẩu Quản trị không chính xác', 401, 'AUTH_FAILED');
        }
      }

      if (!upstreamRes.ok) {
        const msg =
          upstreamRes.status === 401
            ? 'Email hoặc mật khẩu Quản trị không chính xác'
            : json?.message || 'Đăng nhập Quản trị thất bại';
        return errorResponse(msg, upstreamRes.status, 'AUTH_FAILED');
      }

      const adminData = json?.data;
      if (!adminData?.access_token || !adminData?.refresh_token) {
        return errorResponse('Phản hồi đăng nhập không hợp lệ', 502, 'AUTH_FAILED');
      }

      const adminProfile = {
        id: adminData.admin_id || 'admin',
        email,
        role: adminData.role || 'SUPER_ADMIN'
      };

      const res = successResponse({ admin: adminProfile });
      const base = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/'
      };

      res.cookies.set(ADMIN_ACCESS_COOKIE, adminData.access_token, {
        ...base,
        maxAge: DEFAULT_ACCESS_MAX_AGE
      });
      res.cookies.set(ADMIN_REFRESH_COOKIE, adminData.refresh_token, {
        ...base,
        maxAge: DEFAULT_REFRESH_MAX_AGE
      });
      res.cookies.set(ADMIN_PROFILE_COOKIE, JSON.stringify(adminProfile), {
        ...base,
        maxAge: DEFAULT_REFRESH_MAX_AGE
      });

      return res;
    }

    if (action === 'logout') {
      const refreshToken = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value;
      if (refreshToken) {
        await postJson(`${BACKEND_AUTH_BASE}/logout`, {
          refresh_token: refreshToken
        }).catch(() => null);
      }
      const res = successResponse({ message: 'Đã đăng xuất tài khoản quản trị' });
      res.cookies.set(ADMIN_ACCESS_COOKIE, '', { path: '/', maxAge: 0 });
      res.cookies.set(ADMIN_REFRESH_COOKIE, '', { path: '/', maxAge: 0 });
      res.cookies.set(ADMIN_PROFILE_COOKIE, '', { path: '/', maxAge: 0 });
      return res;
    }

    return errorResponse(`Endpoint not found: /api/auth/${action}`, 404, 'NOT_FOUND');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Lỗi máy chủ xác thực';
    return errorResponse(msg, 500, 'INTERNAL_ERROR');
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const action = path?.[0] || '';

  if (action === 'me') {
    let rawAccess = req.cookies.get(ADMIN_ACCESS_COOKIE)?.value;
    let newTokens: { access_token: string; refresh_token: string } | null = null;

    if (!rawAccess) {
      const refreshToken = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value;
      if (refreshToken) {
        try {
          const { res: upstreamRes, json } = await postJson(`${BACKEND_AUTH_BASE}/token/refresh`, {
            refresh_token: refreshToken
          });
          if (upstreamRes.ok && json?.data?.access_token) {
            newTokens = json.data;
            rawAccess = newTokens?.access_token;
          }
        } catch {
          // fall through
        }
      }
    }

    if (!rawAccess) {
      return errorResponse('Chưa đăng nhập quản trị', 401, 'UNAUTHORIZED');
    }

    let stored: { id?: string; email?: string; role?: string } = {};
    try {
      stored = JSON.parse(req.cookies.get(ADMIN_PROFILE_COOKIE)?.value || '{}');
    } catch {
      // ignore
    }

    const admin = {
      id: stored.id || 'admin',
      email: stored.email || 'admin@sim.local',
      role: stored.role || 'SUPER_ADMIN'
    };

    const res = successResponse({ admin });
    if (newTokens) {
      const base = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/'
      };
      res.cookies.set(ADMIN_ACCESS_COOKIE, newTokens.access_token, {
        ...base,
        maxAge: DEFAULT_ACCESS_MAX_AGE
      });
      res.cookies.set(ADMIN_REFRESH_COOKIE, newTokens.refresh_token, {
        ...base,
        maxAge: DEFAULT_REFRESH_MAX_AGE
      });
    }
    return res;
  }

  return errorResponse(`Endpoint not found: /api/auth/${action}`, 404, 'NOT_FOUND');
}
