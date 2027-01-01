import type { Page } from '@/lib/services/base.service';
import {
  financeReadApi,
  financeWalletApi,
  type SettlementParams
} from '@/lib/services/finance.service';
import type {
  AddBrokerWalletBody,
  CreateSettlementBody,
  SettlementPaymentBody
} from '@/lib/services/finance.types';
import { toAutomation, toDeposit, toReceivable, toSettlement, toSolvency } from './mapper';
import type {
  DepositDto,
  ReceivableDto,
  SettlementAutomationDto,
  SettlementDto,
  SettlementMode,
  SolvencyDto
} from './types';

export const settlementService = {
  async list(params: SettlementParams): Promise<Page<SettlementDto>> {
    const page = await financeReadApi.settlements(params);
    return { ...page, items: page.items.map(toSettlement) };
  },

  async receivables(): Promise<ReceivableDto[]> {
    return ((await financeReadApi.receivables()) ?? []).map(toReceivable);
  },

  async automation(): Promise<SettlementAutomationDto> {
    return toAutomation(await financeReadApi.settlementAutomation());
  },

  async deposits(params: SettlementParams): Promise<Page<DepositDto>> {
    const page = await financeReadApi.deposits(params);
    return { ...page, items: page.items.map(toDeposit) };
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

  async release(id: string, overrideReason?: string): Promise<SettlementDto> {
    return toSettlement(await financeWalletApi.releaseSettlement(id, overrideReason));
  },

  remove: (id: string) => financeWalletApi.deleteSettlement(id),

  setMode: (tenantId: string, mode: SettlementMode) =>
    financeWalletApi.setSettlementMode(tenantId, mode),

  addWallet: (body: AddBrokerWalletBody) => financeWalletApi.addBrokerWallet(body),

  removeWallet: (id: string) => financeWalletApi.removeBrokerWallet(id),

  ignoreDeposit: (id: string, reason: string) => financeWalletApi.ignoreDeposit(id, reason),

  restoreDeposit: (id: string) => financeWalletApi.restoreDeposit(id)
};
