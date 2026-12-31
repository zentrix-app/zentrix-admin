import { toLedgerEntry, toWalletAccount } from '@/features/wallet/api/account-mapper';
import {
  AdjustBalanceInput,
  ConfirmWithdrawalInput,
  LedgerEntryDto,
  LedgerEntryRaw,
  WalletAccountDto,
  WalletAccountRaw,
  WalletRef
} from '@/features/wallet/api/types';
import { BaseService, type Page } from './base.service';

const refPath = ({ tenantId, tenantUserId }: WalletRef) =>
  `${encodeURIComponent(tenantId)}/${encodeURIComponent(tenantUserId)}`;

interface WithdrawalLimitsRaw {
  operator_approval_max?: string;
  required_confirmations?: number;
}

export class WalletService extends BaseService {
  constructor() {
    super('/api/wallet');
  }

  async suspendMember(ref: WalletRef, reason: string): Promise<unknown> {
    return this.post(`/members/${refPath(ref)}/suspend`, { reason });
  }

  async activateMember(ref: WalletRef, reason: string): Promise<unknown> {
    return this.post(`/members/${refPath(ref)}/activate`, { reason });
  }

  /**
   * Admin: settle a NEEDS_REVIEW withdrawal as paid, recording its on-chain tx.
   * No dev fallback on purpose: a mocked success must never look like a real approval.
   */
  async confirmWithdrawal(withdrawalId: string, input: ConfirmWithdrawalInput): Promise<unknown> {
    return this.post(`/withdrawals/${encodeURIComponent(withdrawalId)}/confirm`, {
      tx_hash: input.txHash,
      block_number: input.blockNumber,
      ...(input.overrideChainCheck && { override_chain_check: true })
    });
  }

  /**
   * Admin: refund a NEEDS_REVIEW withdrawal once the chain check passes.
   * The override is for super admins and never works after a proven payment.
   */
  async failWithdrawal(
    withdrawalId: string,
    reason: string,
    overrideChainCheck = false
  ): Promise<unknown> {
    return this.post(`/withdrawals/${encodeURIComponent(withdrawalId)}/fail`, {
      reason,
      ...(overrideChainCheck && { override_chain_check: true })
    });
  }

  /**
   * operator_approval_max: largest withdrawal an operator may approve, in USDT.
   * required_confirmations: blocks payout-svc waits for before a withdrawal succeeds.
   */
  async withdrawalLimits(): Promise<WithdrawalLimitsRaw> {
    return this.get('/withdrawals/limits');
  }

  /**
   * Admin: release a PENDING_APPROVAL withdrawal to payout-svc.
   */
  async approveWithdrawal(withdrawalId: string): Promise<unknown> {
    return this.post(`/withdrawals/${encodeURIComponent(withdrawalId)}/approve`);
  }

  /**
   * Admin: turn down a PENDING_APPROVAL withdrawal and refund the held balance.
   */
  async rejectWithdrawal(withdrawalId: string, reason: string): Promise<unknown> {
    return this.post(`/withdrawals/${encodeURIComponent(withdrawalId)}/reject`, { reason });
  }

  /**
   * Balances and freeze state of one member's wallet.
   */
  async getAccount(ref: WalletRef): Promise<WalletAccountDto> {
    return toWalletAccount(await this.get<WalletAccountRaw>(`/balances/${refPath(ref)}`));
  }

  async getLedger(ref: WalletRef, page: number, pageSize: number): Promise<Page<LedgerEntryDto>> {
    const result = await this.getPage<LedgerEntryRaw>(`/accounts/${refPath(ref)}/ledger`, {
      page,
      page_size: pageSize
    });
    return { ...result, items: result.items.map(toLedgerEntry) };
  }

  async freezeAccount(ref: WalletRef, reason: string): Promise<unknown> {
    return this.post(`/accounts/${refPath(ref)}/freeze`, { reason });
  }

  async unfreezeAccount(ref: WalletRef, reason: string): Promise<unknown> {
    return this.post(`/accounts/${refPath(ref)}/unfreeze`, { reason });
  }

  /**
   * Super admin: change the available balance; the key makes a retry safe.
   */
  async adjustBalance(input: AdjustBalanceInput): Promise<unknown> {
    return this.post(`/accounts/${refPath(input)}/adjust`, {
      amount: input.amount,
      reason: input.reason,
      idempotency_key: input.idempotencyKey
    });
  }
}

export const walletService = new WalletService();
