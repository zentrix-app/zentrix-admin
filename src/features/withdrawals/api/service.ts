import { adminService, ADMIN_MAX_PAGE_SIZE } from '@/lib/services/admin.service';
import type { AdminWithdrawalRaw } from '@/lib/services/admin.types';
import { fetchAll, type FetchedAll } from '@/lib/services/fetch-all';

export const withdrawalService = {
  // Every tenant's withdrawals, newest first, with the payout-svc state attached
  list(): Promise<FetchedAll<AdminWithdrawalRaw>> {
    return fetchAll(
      (page) => adminService.withdrawals({ page, page_size: ADMIN_MAX_PAGE_SIZE }),
      (w) => w.id
    );
  }
};
