import { adminService, ADMIN_MAX_PAGE_SIZE } from '@/lib/services/admin.service';
import { fetchAll, type FetchedAll } from '@/lib/services/fetch-all';
import { toMember, toUnownedAccount } from './mapper';
import { MemberLevel, type MemberDto, type UnownedMtAccountDto } from './types';

export const memberService = {
  async list(): Promise<FetchedAll<MemberDto>> {
    const { items, total } = await fetchAll(
      (page) => adminService.members({ page, page_size: ADMIN_MAX_PAGE_SIZE }),
      (m) => m.tenant_user_id
    );
    return { items: items.map(toMember), total };
  },

  async f1s(tenantId: string): Promise<MemberDto[]> {
    const { items } = await fetchAll(
      (page) =>
        adminService.members({
          tenant_id: tenantId,
          role: MemberLevel.F1,
          page,
          page_size: ADMIN_MAX_PAGE_SIZE
        }),
      (m) => m.tenant_user_id
    );
    return items.map(toMember);
  },

  async unownedMtAccounts(): Promise<FetchedAll<UnownedMtAccountDto>> {
    const { items, total } = await fetchAll(
      (page) => adminService.unownedAccounts({ page, page_size: ADMIN_MAX_PAGE_SIZE }),
      (a) => a.id
    );
    return { items: items.map(toUnownedAccount), total };
  }
};
