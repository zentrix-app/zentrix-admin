import type { NextRequest } from 'next/server';
import { readVaultSnapshot } from '@/features/vault/server/snapshot';
import { Capability, roleCan } from '@/features/team/capabilities';
import { adminRoleOf } from '@/features/vault/server/session';
import { ADMIN_ACCESS_COOKIE } from '@/lib/auth/constants';
import { errorResponse, successResponse } from '@/lib/gateway/response';

export const dynamic = 'force-dynamic';

// GET /api/vault: live ZentrixRebateVault state read from chain; the session is checked by backend-go
export async function GET(req: NextRequest) {
  const role = await adminRoleOf(req.cookies.get(ADMIN_ACCESS_COOKIE)?.value);
  if (!role) return errorResponse('Unauthorized', 401, 'UNAUTHORIZED');
  if (!roleCan(role, Capability.VIEW_VAULT)) return errorResponse('Forbidden', 403, 'FORBIDDEN');
  try {
    return successResponse(await readVaultSnapshot(), 200, { 'Cache-Control': 'no-store' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'vault read failed';
    return errorResponse(`Không đọc được vault: ${message}`, 502, 'VAULT_UNREACHABLE');
  }
}
