import type { NextRequest, NextResponse } from 'next/server';
import { errorResponse } from './response';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const DEFAULT_DEV_PORT = '3001';
const JSON_TYPE = 'application/json';

// Scheme, host and optional port only: no path, login, wildcard or space
const ORIGIN_RE = /^https?:\/\/[^\s/\\?#@*]+\/?$/i;

// Browsers leave out a default port, and URL parsing does the same here
function parseOrigin(text: string): string | undefined {
  if (!ORIGIN_RE.test(text) || !URL.canParse(text)) return undefined;
  return new URL(text).origin;
}

const configuredEntries = (): string[] =>
  (process.env.ADMIN_APP_ORIGIN ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

// ADMIN_APP_ORIGIN lists the trusted origins; without it only development has a default
export function trustedOrigins(): string[] {
  const entries = configuredEntries();
  if (entries.length) return entries.flatMap((entry) => parseOrigin(entry) ?? []);
  if (process.env.NODE_ENV === 'production') return [];
  const port = process.env.PORT || DEFAULT_DEV_PORT;
  return [`http://localhost:${port}`, `http://127.0.0.1:${port}`];
}

// Called at startup: a dropped entry would otherwise show up only as a refused login
export function warnInvalidOrigins(): void {
  for (const entry of configuredEntries()) {
    if (parseOrigin(entry)) continue;
    // A pasted login never reaches the log
    const shown = JSON.stringify(entry.replace(/\/\/.*@/, '//***@'));
    console.error(
      `ADMIN_APP_ORIGIN entry ${shown} is ignored: ` +
        'use scheme, host and optional port only, e.g. https://admin.example.com'
    );
  }
}

// Also called at startup, so a bad deployment shows up before the first login fails
export function warnMissingOrigin(): void {
  if (trustedOrigins().length) return;
  console.error(
    'ADMIN_APP_ORIGIN is missing or invalid: login and every write are refused. ' +
      'Set it to the address admins open, e.g. https://admin.example.com'
  );
}

// SameSite cookies still travel from sibling subdomains, so a write must prove it comes from this app
export function rejectForeignOrigin(req: NextRequest): NextResponse | null {
  if (SAFE_METHODS.has(req.method)) return null;
  const trusted = trustedOrigins();
  if (!trusted.length) {
    warnMissingOrigin();
    return errorResponse(
      'Máy chủ chưa cấu hình địa chỉ trang quản trị',
      403,
      'ORIGIN_NOT_CONFIGURED'
    );
  }
  const origin = req.headers.get('origin');
  const allowed =
    origin === null
      ? req.headers.get('sec-fetch-site') === 'same-origin'
      : trusted.includes(origin);
  if (allowed) return null;
  return errorResponse('Yêu cầu không đến từ trang quản trị', 403, 'FOREIGN_ORIGIN');
}

export const mimeType = (req: NextRequest): string | undefined =>
  req.headers.get('content-type')?.split(';')[0].trim().toLowerCase();

// Plain HTML forms cannot send JSON; a bodyless request may leave the type out
export function rejectBodyType(
  req: NextRequest,
  hasBody: boolean,
  accepted: string = JSON_TYPE
): NextResponse | null {
  if (SAFE_METHODS.has(req.method)) return null;
  const type = mimeType(req);
  if (type === accepted || (type === undefined && !hasBody)) return null;
  return errorResponse('Định dạng nội dung không được hỗ trợ', 415, 'UNSUPPORTED_MEDIA_TYPE');
}
