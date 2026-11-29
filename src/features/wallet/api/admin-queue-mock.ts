// Dev fallback rows for the admin withdrawals queue; timestamps are relative to load time
import { WithdrawalRecordDto, WithdrawalStatus } from './types';

const EXNESS_TENANT_ID = '00000000-0000-0000-0000-000000005101';
const SANB_TENANT_ID = '00000000-0000-0000-0000-000000005102';
const FEE_USDT = 0.2;
const MS_PER_MINUTE = 60_000;

const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * MS_PER_MINUTE).toISOString();

interface QueueSeed {
  id: string;
  tenantId: string;
  userId: string;
  amount: number;
  status: WithdrawalStatus;
  createdMin: number;
  updatedMin?: number;
  address: string;
  txHash?: string;
}

const SEEDS: QueueSeed[] = [
  {
    id: 'wd-8812',
    tenantId: EXNESS_TENANT_ID,
    userId: 'tu-yen',
    amount: 1250,
    status: WithdrawalStatus.NEEDS_REVIEW,
    createdMin: 152,
    updatedMin: 151,
    address: '0x3D9a4c1e8B7f2A6d0C5e9F3b1A8d7C2e4F60E71b',
    txHash: '0x5e1a7c3b9d2e4f6a8b0c1d3e5f7a9b2c4d6e8f0a1b3c5d7e9f2a4b6c8d09c0d'
  },
  {
    id: 'wd-8790',
    tenantId: EXNESS_TENANT_ID,
    userId: 'tu-ha',
    amount: 143,
    status: WithdrawalStatus.NEEDS_REVIEW,
    createdMin: 195,
    updatedMin: 194,
    address: '0x9B2e5d7F1a3C6e8D0b4A7f9E2c5B8d1F3a6C1d44',
    txHash: '0x8c4d2e6f0a1b3c5d7e9f2a4b6c8d0e1f3a5b7c9d2e4f6a8b0c1d3e5f7a92b17'
  },
  {
    id: 'wd-8824',
    tenantId: EXNESS_TENANT_ID,
    userId: 'tu-khoa',
    amount: 640,
    status: WithdrawalStatus.BROADCAST,
    createdMin: 9,
    updatedMin: 8,
    address: '0x4F1c8A2e6D9b3F7a0E5c1B8d4A2f6C9e3B7d0a12',
    txHash: '0x1f3a5c7e9b2d4f6a8c0e1b3d5f7a9c2e4b6d8f0a1c3e5b7d9f2a4c6e8b0d3e21'
  },
  {
    id: 'wd-8823',
    tenantId: SANB_TENANT_ID,
    userId: 'tu-lan',
    amount: 520,
    status: WithdrawalStatus.BROADCAST,
    createdMin: 14,
    updatedMin: 13,
    address: '0x7A3e9C1d5F8b2E6a0D4c7B1f9E3a5C8d2F6b4e90',
    txHash: '0x2b4d6f8a0c1e3b5d7f9a2c4e6b8d0f1a3c5e7b9d2f4a6c8e0b1d3f5a7c9e4f32'
  },
  {
    id: 'wd-8822',
    tenantId: EXNESS_TENANT_ID,
    userId: 'tu-phuc',
    amount: 380,
    status: WithdrawalStatus.PENDING,
    createdMin: 3,
    address: '0x2C6f0B4e8A1d5C9f3E7b2A6d0C4e8B1f5A9c3d77'
  },
  {
    id: 'wd-8821',
    tenantId: EXNESS_TENANT_ID,
    userId: 'tu-minh',
    amount: 540,
    status: WithdrawalStatus.BROADCAST,
    createdMin: 22,
    updatedMin: 21,
    address: '0x5E8b2D6f0A3c7E1b9D4f8A2c6E0b3D7f1A5c9b08',
    txHash: '0x3c5e7a9b1d3f5a7c9e2b4d6f8a0c1e3b5d7f9a2c4e6b8d0f1a3c5e7b9d5a43'
  },
  {
    id: 'wd-8820',
    tenantId: SANB_TENANT_ID,
    userId: 'tu-bao',
    amount: 250,
    status: WithdrawalStatus.PENDING,
    createdMin: 5,
    address: '0x8D1f5B9e3C7a0F4d8B2e6C0a4F8d1B5e9C3a7f65'
  },
  {
    id: 'wd-8818',
    tenantId: EXNESS_TENANT_ID,
    userId: 'tu-an',
    amount: 150,
    status: WithdrawalStatus.BROADCAST,
    createdMin: 31,
    updatedMin: 30,
    address: '0x6B0d4F8a2E5c9B3f7D1a5E9c3B6f0D4a8E2c6d19',
    txHash: '0x4d6f8b0c2e4a6c8e0b1d3f5a7c9e2b4d6f8a0c1e3b5d7f9a2c4e6b8d0f6b54'
  },
  {
    id: 'wd-8805',
    tenantId: EXNESS_TENANT_ID,
    userId: 'tu-khoa',
    amount: 1200,
    status: WithdrawalStatus.CONFIRMED,
    createdMin: 96,
    updatedMin: 90,
    address: '0x4F1c8A2e6D9b3F7a0E5c1B8d4A2f6C9e3B7d0a12',
    txHash: '0x5e7a9c1d3f5b7d9a2c4e6b8d0f1a3c5e7b9d2f4a6c8e0b1d3f5a7c9e2b47c65'
  },
  {
    id: 'wd-8801',
    tenantId: SANB_TENANT_ID,
    userId: 'tu-lan',
    amount: 760,
    status: WithdrawalStatus.CONFIRMED,
    createdMin: 206,
    updatedMin: 200,
    address: '0x7A3e9C1d5F8b2E6a0D4c7B1f9E3a5C8d2F6b4e90',
    txHash: '0x6f8b0d2e4a6c8e0b1d3f5a7c9e2b4d6f8a0c1e3b5d7f9a2c4e6b8d0f1a38d76'
  },
  {
    id: 'wd-8777',
    tenantId: EXNESS_TENANT_ID,
    userId: 'tu-phuc',
    amount: 150,
    status: WithdrawalStatus.FAILED,
    createdMin: 380,
    updatedMin: 240,
    address: '0x2C6f0B4e8A1d5C9f3E7b2A6d0C4e8B1f5A9c3d77',
    txHash: '0x7a9c1e3b5d7f9a2c4e6b8d0f1a3c5e7b9d2f4a6c8e0b1d3f5a7c9e2b4d6e87'
  }
];

export const MOCK_ADMIN_QUEUE_WITHDRAWALS: WithdrawalRecordDto[] = SEEDS.map((seed) => ({
  id: seed.id,
  tenantId: seed.tenantId,
  userId: seed.userId,
  payoutWalletId: `pw-${seed.userId}`,
  payoutAddress: seed.address,
  amount: seed.amount,
  fee: FEE_USDT,
  netAmount: seed.amount - FEE_USDT,
  currency: 'USDT',
  status: seed.status,
  txHash: seed.txHash,
  createdAt: minutesAgo(seed.createdMin),
  updatedAt: seed.updatedMin === undefined ? undefined : minutesAgo(seed.updatedMin)
}));
