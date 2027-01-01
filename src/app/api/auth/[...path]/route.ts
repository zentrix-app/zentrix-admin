import { NextRequest, NextResponse } from 'next/server';
import { AUTH_BACKEND_BASE } from '@/lib/auth/backend';
import {
  ADMIN_ACCESS_COOKIE,
  ADMIN_PROFILE_COOKIE,
  ADMIN_REFRESH_COOKIE,
  BASE_COOKIE_OPTIONS,
  REFRESH_TOKEN_MAX_AGE_SECONDS,
  SIM_ACCESS_TOKEN,
  SIM_LOGIN_ENABLED,
  SIM_REFRESH_TOKEN
} from '@/lib/auth/constants';
import { decodeTokenClaims, subjectFromClaims } from '@/lib/auth/jwt';
import { isEnded, markEnded } from '@/lib/auth/ended-sessions';
import { endSession, refreshSession, RefreshStatus, type TokenPair } from '@/lib/auth/refresh';
import { isSimToken } from '@/lib/auth/session-check';
import { clearSessionCookies, setSessionCookies } from '@/lib/auth/session-cookies';
import { clientHeaders } from '@/lib/gateway/client-headers';
import { rejectBodyType, rejectForeignOrigin } from '@/lib/gateway/request-guard';
import { errorResponse, successResponse } from '@/lib/gateway/response';

const LOGIN_ACTION = 'login';
const CODE_ACTION = 'login-code';
const VERIFY_ACTION = 'login-verify';
const BODY_ACTIONS = new Set([LOGIN_ACTION, CODE_ACTION, VERIFY_ACTION]);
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

async function postJson(url: string, payload: unknown, incoming: Headers) {
  const headers = new Headers({ 'Content-Type': 'application/json', ...clientHeaders(incoming) });
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  const json = await res.json().catch(() => null);
  return { res, json };
}

// Answers 401 for a refused token and 502 when the backend gave no usable answer
async function refreshTokens(
  req: NextRequest
): Promise<{ tokens: TokenPair; status?: never } | { tokens: null; status: 401 | 502 }> {
  const refreshToken = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value;
  if (!refreshToken) return { tokens: null, status: 401 };
  const result = await refreshSession(refreshToken, req.headers);
  if (result.status === RefreshStatus.OK) return { tokens: result.tokens };
  return { tokens: null, status: result.status === RefreshStatus.REJECTED ? 401 : 502 };
}

const emailOf = (body: { email?: unknown } | null): string =>
  String(body?.email ?? '')
    .trim()
    .toLowerCase();

// Puts the tokens in httpOnly cookies; the browser only ever sees the profile
function startSession(email: string, data?: Record<string, string>): NextResponse {
  if (!data?.access_token || !data?.refresh_token) {
    return errorResponse('Phản hồi đăng nhập không hợp lệ', 502, 'AUTH_FAILED');
  }
  const admin = { id: data.admin_id || 'admin', email, role: data.role || '' };
  const res = successResponse({ admin });
  setSessionCookies(res, { access_token: data.access_token, refresh_token: data.refresh_token });
  res.cookies.set(ADMIN_PROFILE_COOKIE, JSON.stringify(admin), {
    ...BASE_COOKIE_OPTIONS,
    maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS
  });
  return res;
}

async function requestCode(req: NextRequest): Promise<NextResponse> {
  const email = emailOf(await req.json().catch(() => null));
  const { res, json } = await postJson(
    `${AUTH_BACKEND_BASE}/admin/login/code`,
    { email },
    req.headers
  );
  if (res.status === 429) {
    return errorResponse(
      'Bạn vừa xin mã quá nhiều lần. Hãy thử lại sau 15 phút.',
      429,
      'THROTTLED'
    );
  }
  if (!res.ok || !json?.data?.request_id) {
    return errorResponse(
      'Chưa gửi được mã, hãy thử lại.',
      res.ok ? 502 : res.status,
      'CODE_FAILED'
    );
  }
  return successResponse({ request_id: json.data.request_id });
}

const VERIFY_ERRORS: Record<number, string> = {
  401: 'Mã không đúng. Kiểm tra lại mã trong email mới nhất.',
  410: 'Mã đã hết hạn, đã dùng hoặc bị nhập sai quá 5 lần. Hãy gửi lại mã mới.',
  429: 'Bạn thao tác quá nhanh. Hãy đợi một phút rồi thử lại.'
};

async function verifyCode(req: NextRequest): Promise<NextResponse> {
  const body = await req.json().catch(() => null);
  const { res, json } = await postJson(
    `${AUTH_BACKEND_BASE}/admin/login/verify`,
    { request_id: String(body?.request_id ?? ''), code: String(body?.code ?? '').trim() },
    req.headers
  );
  if (!res.ok) {
    return errorResponse(
      VERIFY_ERRORS[res.status] ?? 'Chưa đăng nhập được, hãy thử lại.',
      res.status,
      'AUTH_FAILED'
    );
  }
  return startSession(emailOf(body), json?.data);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const action = path?.[0] || '';
  const refused = rejectForeignOrigin(req) ?? rejectBodyType(req, BODY_ACTIONS.has(action));
  if (refused) return refused;

  try {
    if (action === CODE_ACTION) return await requestCode(req);
    if (action === VERIFY_ACTION) return await verifyCode(req);

    if (action === LOGIN_ACTION) {
      const body = await req.json().catch(() => ({}));
      const email = emailOf(body);
      const password = body?.password;
      // auth-svc requires a TOTP code for admin login
      const totpCode = typeof body?.totp_code === 'string' ? body.totp_code.trim() : '';

      let result: LoginUpstreamResult;

      try {
        const upstream = await postJson(
          `${AUTH_BACKEND_BASE}/admin/login`,
          { email, password, ...(totpCode && { totp_code: totpCode }) },
          req.headers
        );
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

      return startSession(email, json?.data);
    }

    if (action === 'refresh') {
      const { tokens, status } = await refreshTokens(req);
      // Cookies stay on failure: a parallel refresh may have just rotated them
      if (!tokens)
        return errorResponse('Không gia hạn được phiên quản trị', status, 'REFRESH_FAILED');
      const res = successResponse({ refreshed: true });
      setSessionCookies(res, tokens);
      return res;
    }

    if (action === 'logout') {
      const refreshToken = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value;
      const accessToken = req.cookies.get(ADMIN_ACCESS_COOKIE)?.value;
      // Simulation tokens are constants, so ending them would block the next simulated login
      if (!isSimToken(accessToken)) {
        if (accessToken) markEnded(accessToken);
        if (refreshToken) await endSession(refreshToken, req.headers);
      }
      const res = successResponse({ message: 'Đã đăng xuất tài khoản quản trị' });
      clearSessionCookies(res);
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
    if (rawAccess && isEnded(rawAccess)) rawAccess = undefined;
    let newTokens: TokenPair | null = null;

    if (!rawAccess) {
      const result = await refreshTokens(req);
      if (result.tokens) {
        newTokens = result.tokens;
        rawAccess = result.tokens.access_token;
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
      role: claims?.role || stored.role || ''
    };

    const res = successResponse({ admin });
    if (newTokens) setSessionCookies(res, newTokens);
    return res;
  }

  return errorResponse(`Endpoint not found: /api/auth/${action}`, 404, 'NOT_FOUND');
}
