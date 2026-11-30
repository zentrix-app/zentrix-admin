/**
 * ----------------------------------------------------------------------------
 * ISOLATED MOCK FALLBACK ADAPTER FOR WALLET SERVICE
 * ----------------------------------------------------------------------------
 * This module provides development and offline fallbacks when zentrix-backend-go
 * is unreachable or endpoints are in transition.
 * It is deliberately kept in a separate file so it can be cleanly detached later.
 */

import { WithdrawalRecordDto, WithdrawalStatus } from './types';
import { MOCK_ADMIN_QUEUE_WITHDRAWALS } from './admin-queue-mock';

export const MOCK_WITHDRAWALS: WithdrawalRecordDto[] = [
  ...MOCK_ADMIN_QUEUE_WITHDRAWALS,
  {
    id: 'wd-001',
    tenantId: 'default',
    userId: 'user-001',
    payoutWalletId: 'pw-001',
    payoutAddress: '0x71C8F69c6B1512AFEF75583b28A3bAF8a9D68971',
    amount: 5000.0,
    fee: 0,
    netAmount: 5000.0,
    currency: 'USD',
    status: WithdrawalStatus.CONFIRMED,
    txHash: '0xe8a95d40df35c7f8c057193ab4d5cf33a59bd2d9e05f013d56b4618e4ff88902',
    createdAt: '2026-05-15 14:10:00'
  },
  {
    id: 'wd-002',
    tenantId: 'default',
    userId: 'user-001',
    payoutWalletId: 'pw-001',
    payoutAddress: '0x71C8F69c6B1512AFEF75583b28A3bAF8a9D68971',
    amount: 3500.0,
    fee: 0,
    netAmount: 3500.0,
    currency: 'USD',
    status: WithdrawalStatus.CONFIRMED,
    txHash: '0x7a3d92ecf6b7c93848b57a1b3294318c4cbe8495029a1b183fbc3cf72ef13ea0',
    createdAt: '2026-05-02 09:45:00'
  },
  {
    id: 'wd-003',
    tenantId: 'default',
    userId: 'user-001',
    payoutWalletId: 'pw-001',
    payoutAddress: '0x71C8F69c6B1512AFEF75583b28A3bAF8a9D68971',
    amount: 1200.0,
    fee: 0,
    netAmount: 1200.0,
    currency: 'USD',
    status: WithdrawalStatus.BROADCAST,
    txHash: '0x4b7f329ea7c89f5bc3e284a1e94cf68bd93b5847293bcfd81ad94cfec839bf01',
    createdAt: '2026-04-20 16:30:00'
  }
];

export const walletFallbackAdapter = {
  getWithdrawals(): WithdrawalRecordDto[] {
    return MOCK_WITHDRAWALS;
  }
};
