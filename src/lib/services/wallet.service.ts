import { toLedgerEntry, toWalletAccount } from '@/features/wallet/api/account-mapper';
import { toWalletTree } from '@/features/wallet/api/tree-mapper';
import {
  AdjustBalanceInput,
  ConfirmWithdrawalInput,
  CreateF0Input,
  LedgerEntryDto,
  LedgerEntryRaw,
  MoveBranchInput,
  ReplaceF0Input,
  WalletAccountDto,
  WalletAccountRaw,
  WalletRef,
  WalletTreeDto,
  WalletTreeRaw
} from '@/features/wallet/api/types';
import { BaseService, type Page } from './base.service';

const refPath = ({ tenantId, tenantUserId }: WalletRef) =>
  `${encodeURIComponent(tenantId)}/${encodeURIComponent(tenantUserId)}`;

export class WalletService extends BaseService {
  constructor() {
    super('/api/wallet');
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
   * Admin: make a member the tenant's F0. Matches Go backend: POST /api/v1/wallet/tree/f0
   */
  async createF0({ tenantId, userId, referralCode }: CreateF0Input): Promise<unknown> {
    return this.post('/tree/f0', {
      tenant_id: tenantId,
      user_id: userId,
      referral_code: referralCode
    });
  }

  /**
   * Super admin: hand every F2 of one F1 to another F1; only trades closed later follow it.
   */
  async moveBranch(input: MoveBranchInput): Promise<{ moved: number }> {
    return this.post('/tree/move-branch', {
      tenant_id: input.tenantId,
      from_f1_id: input.fromF1Id,
      to_f1_id: input.toF1Id,
      reason: input.reason
    });
  }

  /**
   * Super admin: put another member at the top of the tenant's tree.
   */
  async replaceF0(input: ReplaceF0Input): Promise<unknown> {
    return this.post('/tree/replace-f0', {
      tenant_id: input.tenantId,
      new_user_id: input.userId,
      ...(input.referralCode && { referral_code: input.referralCode }),
      reason: input.reason
    });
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
   * Largest withdrawal an operator may approve, in USDT.
   */
  async operatorApprovalMax(): Promise<string | undefined> {
    const limits = await this.get<{ operator_approval_max?: string }>('/withdrawals/limits');
    return limits.operator_approval_max;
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
