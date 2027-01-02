import type { Page } from '@/lib/services/base.service';
import {
  platformFeeReadApi,
  platformFeeWalletApi,
  type PlatformLedgerParams,
  type RecordTransferBody,
  type SetPlatformFeeBody
} from '@/lib/services/platform-fee.service';
import { toFeeRates, toPlatformLedger, toPlatformTransfer, toPlatformWallet } from './mapper';
import type {
  FeeRatesDto,
  PlatformLedgerDto,
  PlatformTransferDto,
  PlatformWalletDto
} from './types';

export const platformFeeService = {
  async rates(tenantId: string): Promise<FeeRatesDto> {
    return toFeeRates(await platformFeeReadApi.fees(tenantId));
  },

  async wallet(): Promise<PlatformWalletDto> {
    return toPlatformWallet(await platformFeeReadApi.wallet());
  },

  async ledger(params: PlatformLedgerParams): Promise<Page<PlatformLedgerDto>> {
    const page = await platformFeeReadApi.ledger(params);
    return { ...page, items: page.items.map(toPlatformLedger) };
  },

  async transfers(page: number, limit: number): Promise<Page<PlatformTransferDto>> {
    const result = await platformFeeReadApi.transfers({ page, limit });
    return { ...result, items: result.items.map(toPlatformTransfer) };
  },

  setRate: (tenantId: string, body: SetPlatformFeeBody) =>
    platformFeeWalletApi.setFee(tenantId, body),

  removeRate: (tenantId: string, symbol: string) =>
    platformFeeWalletApi.removeFee(tenantId, symbol),

  recordTransfer: (body: RecordTransferBody) => platformFeeWalletApi.recordTransfer(body),

  voidTransfer: (id: string, reason: string) => platformFeeWalletApi.voidTransfer(id, reason)
};
