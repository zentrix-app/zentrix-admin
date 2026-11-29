import { NextRequest, NextResponse } from 'next/server';
import { SERVICE_CONFIGS } from '@/lib/gateway/constants';
import { decodeTokenClaims, subjectFromClaims } from '@/lib/auth/jwt';
import { errorResponse, successResponse } from '@/lib/gateway/response';
import {
  ACCESS_TOKEN_MAX_AGE_SECONDS,
  ADMIN_ACCESS_COOKIE,
  ADMIN_PROFILE_COOKIE,
  ADMIN_REFRESH_COOKIE,
  BASE_COOKIE_OPTIONS,
  DEFAULT_AUTH_BACKEND_URL,
  DEFAULT_AUTH_PREFIX,
  REFRESH_TOKEN_MAX_AGE_SECONDS,
  SIM_ACCESS_TOKEN,
  SIM_LOGIN_ENABLED,
  SIM_REFRESH_TOKEN
} from '@/lib/auth/constants';

const BACKEND_AUTH_BASE =
  (SERVICE_CONFIGS.AUTH.baseUrl || DEFAULT_AUTH_BACKEND_URL) +
  (SERVICE_CONFIGS.AUTH.prefix || DEFAULT_AUTH_PREFIX);

const SIM_ADMIN_EMAIL = process.env.ADMIN_SIM_EMAIL;
const SIM_ADMIN_PASSWORD = process.env.ADMIN_SIM_PASSWORD;

interface LoginUpstreamResult {
  ok: boolean;
  status: number;
  json: { message?: string; data?: Record<string, string> } | null;
}

function isSimCredentials(email: string, password: unknown): boolean {
  return (
    SIM_LOGIN_ENABLED &&
    !!SIM_ADMIN_EMAIL &&
    !!SIM_ADMIN_PASSWORD &&
    email === SIM_ADMIN_EMAIL.toLowerCase() &&
    password === SIM_ADMIN_PASSWORD
  );
}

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
      // auth-svc requires a TOTP code for admin login
      const totpCode = typeof body?.totp_code === 'string' ? body.totp_code.trim() : '';

      let result: LoginUpstreamResult;

      try {
        const upstream = await postJson(`${BACKEND_AUTH_BASE}/admin/login`, {
          email,
          password,
          ...(totpCode && { totp_code: totpCode })
        });
        result = { ok: upstream.res.ok, status: upstream.res.status, json: upstream.json };
      } catch {
        if (!isSimCredentials(email, password)) {
          return errorResponse('Email hoặc mật khẩu Quản trị không chính xác', 401, 'AUTH_FAILED');
        }
        result = {
          ok: true,
          status: 200,
          json: {
            data: {
              access_token: SIM_ACCESS_TOKEN,
              refresh_token: SIM_REFRESH_TOKEN
            }
          }
        };
      }

      const { json } = result;
      if (!result.ok) {
        const msg =
          result.status === 401
            ? 'Email, mật khẩu hoặc mã 2FA Quản trị không chính xác'
            : json?.message || 'Đăng nhập Quản trị thất bại';
        return errorResponse(msg, result.status, 'AUTH_FAILED');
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
      const base = BASE_COOKIE_OPTIONS;

      res.cookies.set(ADMIN_ACCESS_COOKIE, adminData.access_token, {
        ...base,
        maxAge: ACCESS_TOKEN_MAX_AGE_SECONDS
      });
      res.cookies.set(ADMIN_REFRESH_COOKIE, adminData.refresh_token, {
        ...base,
        maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS
      });
      res.cookies.set(ADMIN_PROFILE_COOKIE, JSON.stringify(adminProfile), {
        ...base,
        maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS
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

    // Identity and role come from the token claims; the profile cookie only supplies the email.
    const claims = decodeTokenClaims(rawAccess);
    const admin = {
      id: subjectFromClaims(claims) || stored.id || 'admin',
      email: stored.email || '',
      role: claims?.role || stored.role || 'SUPER_ADMIN'
    };

    const res = successResponse({ admin });
    if (newTokens) {
      const base = BASE_COOKIE_OPTIONS;
      res.cookies.set(ADMIN_ACCESS_COOKIE, newTokens.access_token, {
        ...base,
        maxAge: ACCESS_TOKEN_MAX_AGE_SECONDS
      });
      res.cookies.set(ADMIN_REFRESH_COOKIE, newTokens.refresh_token, {
        ...base,
        maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS
      });
    }
    return res;
  }

  return errorResponse(`Endpoint not found: /api/auth/${action}`, 404, 'NOT_FOUND');
}
