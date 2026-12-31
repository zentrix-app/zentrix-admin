import { adminService, ADMIN_MAX_PAGE_SIZE } from '@/lib/services/admin.service';
import { fetchAll, type FetchedAll } from '@/lib/services/fetch-all';
import { toMember, toUnownedAccount } from './mapper';
import { type MemberDto, MemberLevel, type UnownedMtAccountDto } from './types';

export const memberService = {
  async list(): Promise<FetchedAll<MemberDto>> {
    const { items, total } = await fetchAll(
      (page) => adminService.members({ page, page_size: ADMIN_MAX_PAGE_SIZE }),
      (m) => m.tenant_user_id
    );
    const f0Ids = new Set(
      items.filter((m) => m.role === MemberLevel.F0).map((m) => m.tenant_user_id)
    );
    return { items: items.map((m) => toMember(m, f0Ids)), total };
  },

  async unownedMtAccounts(): Promise<FetchedAll<UnownedMtAccountDto>> {
    const { items, total } = await fetchAll(
      (page) => adminService.unownedAccounts({ page, page_size: ADMIN_MAX_PAGE_SIZE }),
      (a) => a.id
    );
    return { items: items.map(toUnownedAccount), total };
  }
};
