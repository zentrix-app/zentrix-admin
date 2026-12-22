import type { NextRequest } from 'next/server';
import { readVaultSnapshot } from '@/features/vault/server/snapshot';
import { ADMIN_ACCESS_COOKIE, SIM_ACCESS_TOKEN, SIM_LOGIN_ENABLED } from '@/lib/auth/constants';
import { isUsableAccessToken } from '@/lib/auth/jwt';
import { errorResponse, successResponse } from '@/lib/gateway/response';

export const dynamic = 'force-dynamic';

// Same gate as src/proxy.ts uses for pages: a non-expired admin access token
function hasAdminSession(req: NextRequest): boolean {
  const token = req.cookies.get(ADMIN_ACCESS_COOKIE)?.value;
  return (
    !!token && (isUsableAccessToken(token) || (SIM_LOGIN_ENABLED && token === SIM_ACCESS_TOKEN))
  );
}

// GET /api/vault: live ZentrixRebateVault state read from chain, no backend involved
export async function GET(req: NextRequest) {
  if (!hasAdminSession(req)) return errorResponse('Unauthorized', 401, 'UNAUTHORIZED');
  try {
    return successResponse(await readVaultSnapshot(), 200, { 'Cache-Control': 'no-store' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'vault read failed';
    return errorResponse(`Không đọc được vault: ${message}`, 502, 'VAULT_UNREACHABLE');
  }
}
