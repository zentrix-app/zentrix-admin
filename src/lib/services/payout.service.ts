import { payoutFallbackAdapter } from '@/features/payout/api/fallback';
import {
  HotWalletBalanceDto,
  HotWalletBalanceRaw,
  PayoutDetailDto
} from '@/features/payout/api/types';
import { BaseService } from './base.service';

export class PayoutService extends BaseService {
  constructor() {
    super('/api/payout');
  }

  /**
   * Query status of an on-chain payout
   * Matches Go backend: GET /api/v1/payouts/:withdrawal_id
   */
  async getPayoutStatus(withdrawalId: string): Promise<PayoutDetailDto> {
    try {
      return await this.get<PayoutDetailDto>(`/${withdrawalId}`);
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') {
        return payoutFallbackAdapter.getPayoutStatus(withdrawalId);
      }
      throw err;
    }
  }

  /**
   * Query admin hot-wallet EVM balance
   * Matches Go backend: GET /api/v1/payouts/hot-wallet/balance
   * No dev fallback on purpose: a fake balance must never look like real funds.
   */
  async getHotWalletBalance(): Promise<HotWalletBalanceDto> {
    const raw = await this.get<HotWalletBalanceRaw>('/hot-wallet/balance');
    return {
      network: raw.network,
      usdt: Number(raw.token_usdt),
      gasBnb: Number(raw.native_gas_bnb),
      trackedCount: raw.tracked_count
    };
  }
}

export const payoutService = new PayoutService();
