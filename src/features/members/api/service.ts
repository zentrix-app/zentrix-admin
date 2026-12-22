import { adminService, ADMIN_MAX_PAGE_SIZE } from '@/lib/services/admin.service';
import { fetchAll } from '@/lib/services/fetch-all';
import { toMember, toUnownedAccount } from './mapper';
import type { MemberDto, UnownedMtAccountDto } from './types';

export const memberService = {
  async list(): Promise<MemberDto[]> {
    const rows = await fetchAll((page) =>
      adminService.members({ page, page_size: ADMIN_MAX_PAGE_SIZE })
    );
    return rows.map(toMember);
  },

  async unownedMtAccounts(): Promise<UnownedMtAccountDto[]> {
    const rows = await adminService.unownedAccounts({ page_size: ADMIN_MAX_PAGE_SIZE });
    return rows.map(toUnownedAccount);
  }
};
