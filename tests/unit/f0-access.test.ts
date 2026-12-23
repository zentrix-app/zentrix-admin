import { describe, expect, it } from 'bun:test';
import { Access, CAPABILITIES } from '@/features/team/constants';
import { F0_SUPER_ADMIN_ONLY } from '@/features/tenants/constants';
import { f0ErrorText } from '@/features/tenants/utils/f0-error';
import { ApiError } from '@/lib/services/base.service';

const refused = (statusCode: number, message = 'x') =>
  f0ErrorText(new ApiError({ statusCode, message }));

describe('assigning an F0', () => {
  it('is listed as super admin only', () => {
    const row = CAPABILITIES.find((c) => c.label.startsWith('Gán tổng đại lý F0'));
    expect(row?.operator).toBe(Access.NONE);
  });

  it('explains a missing right, a non-member and any other refusal', () => {
    expect(refused(403)).toBe(F0_SUPER_ADMIN_ONLY);
    expect(refused(404)).toContain('chưa là thành viên');
    expect(refused(409, 'tenant already has an F0')).toContain('tenant already has an F0');
  });
});
