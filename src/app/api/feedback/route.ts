import type { NextRequest } from 'next/server';
import { feedbackPayloadSchema } from '@/features/feedback/api/schema';
import { createIssue, readGithubConfig } from '@/features/feedback/server/github';
import { buildIssueContent } from '@/features/feedback/server/issue-content';
import { isRateLimited } from '@/features/feedback/server/rate-limit';
import { Capability, roleCan } from '@/features/team/capabilities';
import { adminRoleOf } from '@/features/team/server/session';
import { ADMIN_ACCESS_COOKIE } from '@/lib/auth/constants';
import { decodeTokenClaims, subjectFromClaims } from '@/lib/auth/jwt';
import { rejectBodyType, rejectForeignOrigin } from '@/lib/gateway/request-guard';
import { errorResponse, successResponse } from '@/lib/gateway/response';

// POST /api/feedback: turns an admin's feedback into a GitHub issue; the session is checked by backend-go
export async function POST(req: NextRequest) {
  const refused = rejectForeignOrigin(req) ?? rejectBodyType(req, true);
  if (refused) return refused;

  const github = readGithubConfig();
  if (!github) return errorResponse('Chưa bật góp ý', 404, 'NOT_FOUND');

  const token = req.cookies.get(ADMIN_ACCESS_COOKIE)?.value;
  const role = await adminRoleOf(token);
  if (!role) return errorResponse('Unauthorized', 401, 'UNAUTHORIZED');
  if (!roleCan(role, Capability.SEND_FEEDBACK)) {
    return errorResponse('Forbidden', 403, 'FORBIDDEN');
  }

  const payload = feedbackPayloadSchema.safeParse(await req.json().catch(() => null));
  if (!payload.success) return errorResponse('Góp ý không hợp lệ', 400, 'INVALID_FEEDBACK');

  const adminId = subjectFromClaims(decodeTokenClaims(token));
  if (await isRateLimited(adminId)) {
    return errorResponse('Gửi góp ý quá nhanh', 429, 'RATE_LIMITED');
  }

  try {
    const content = buildIssueContent(payload.data, {
      adminId,
      role,
      host: req.headers.get('host'),
      userAgent: req.headers.get('user-agent')
    });
    return successResponse({ issueNumber: await createIssue(github, content) }, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'lỗi không xác định';
    return errorResponse(`Không tạo được góp ý: ${message}`, 502, 'ISSUE_CREATE_FAILED');
  }
}
