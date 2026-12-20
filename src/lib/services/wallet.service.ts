import { walletFallbackAdapter } from '@/features/wallet/api/fallback';
import { toWalletTree } from '@/features/wallet/api/tree-mapper';
import { WalletTreeDto, WalletTreeRaw, WithdrawalRecordDto } from '@/features/wallet/api/types';
import { BaseService } from './base.service';

export class WalletService extends BaseService {
  constructor() {
    super('/api/wallet');
  }

  /**
   * Fetch user withdrawal history
   * Matches Go backend: GET /api/v1/wallet/withdrawals
   */
  async getWithdrawals(): Promise<WithdrawalRecordDto[]> {
    try {
      return await this.get<WithdrawalRecordDto[]>('/withdrawals');
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') {
        return walletFallbackAdapter.getWithdrawals();
      }
      throw err;
    }
  }

  /**
   * Downline tree below a tenant user; admin token bypasses the ownership check.
   * Matches Go backend: GET /api/v1/wallet/tree/:tenantId/:tenantUserId (no dev fallback).
   */
  async getTree(tenantId: string, tenantUserId: string): Promise<WalletTreeDto> {
    const path = `/tree/${encodeURIComponent(tenantId)}/${encodeURIComponent(tenantUserId)}`;
    return toWalletTree(await this.get<WalletTreeRaw>(path));
  }

  /**
   * Admin: approve a requested withdrawal and trigger payout.
   * No dev fallback on purpose: a mocked success must never look like a real approval.
   */
  async confirmWithdrawal(withdrawalId: string): Promise<unknown> {
    return this.post(`/withdrawals/${encodeURIComponent(withdrawalId)}/confirm`, {});
  }

  /**
   * Admin: reject a withdrawal and refund the balance.
   */
  async failWithdrawal(withdrawalId: string, reason: string): Promise<unknown> {
    return this.post(`/withdrawals/${encodeURIComponent(withdrawalId)}/fail`, { reason });
  }
}

export const walletService = new WalletService();
