import type { Page } from '@/lib/services/base.service';
import {
  financeReadApi,
  financeWalletApi,
  type SettlementParams
} from '@/lib/services/finance.service';
import type { CreateSettlementBody, SettlementPaymentBody } from '@/lib/services/finance.types';
import { toReceivable, toSettlement, toSolvency } from './mapper';
import type { ReceivableDto, SettlementDto, SolvencyDto } from './types';

export const settlementService = {
  async list(params: SettlementParams): Promise<Page<SettlementDto>> {
    const page = await financeReadApi.settlements(params);
    return { ...page, items: page.items.map(toSettlement) };
  },

  async receivables(): Promise<ReceivableDto[]> {
    return ((await financeReadApi.receivables()) ?? []).map(toReceivable);
  },

  async solvency(): Promise<SolvencyDto> {
    return toSolvency(await financeReadApi.solvency());
  },

  async create(body: CreateSettlementBody): Promise<SettlementDto> {
    return toSettlement(await financeWalletApi.createSettlement(body));
  },

  async recordPayment(id: string, body: SettlementPaymentBody): Promise<SettlementDto> {
    return toSettlement(await financeWalletApi.recordPayment(id, body));
  },

  async voidPayment(id: string, paymentId: string): Promise<SettlementDto> {
    return toSettlement(await financeWalletApi.voidPayment(id, paymentId));
  },

  async release(id: string): Promise<SettlementDto> {
    return toSettlement(await financeWalletApi.releaseSettlement(id));
  },

  remove: (id: string) => financeWalletApi.deleteSettlement(id)
};
