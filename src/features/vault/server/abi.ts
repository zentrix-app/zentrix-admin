import { VaultEventType, VaultRole, type VaultEventDto } from '../api/types';

// First 4 bytes of keccak256 of each ZentrixRebateVault / ERC-20 view signature
export const SELECTOR = {
  paused: '0x5c975abb',
  maxPayoutAmount: '0xf8d96c98',
  dailyPayoutLimit: '0x150768b0',
  remainingDailyLimit: '0xeb880a88',
  availableToAllocate: '0x4adf31c3',
  totalPaidOut: '0x1357e1dc',
  totalPendingFees: '0x109e62ea',
  admin: '0xf851a440',
  pendingAdmin: '0x26782247',
  token: '0xfc0c546a',
  decimals: '0x313ce567',
  hasRole: '0x91d14854'
} as const;

// keccak256 of each role name; DEFAULT_ADMIN_ROLE is bytes32(0)
export const ROLE_HASH: Record<VaultRole, string> = {
  [VaultRole.ADMIN]: `0x${'0'.repeat(64)}`,
  [VaultRole.RELAYER]: '0xe2b7fb3b832174769106daebcfd6d1970523240dda11281102db9363b83b0dc4',
  [VaultRole.PAUSER]: '0x65d7a28e3265b37a6474929f336521b332c1681b933f6cb9f3376673440d862a',
  [VaultRole.FUNDER]: '0x0914bb97ca83e85ef385857d9d418f187ff630589e0c9f44db92976d8e4519cb'
};

const ROLE_BY_HASH = new Map(
  Object.entries(ROLE_HASH).map(([role, hash]) => [hash, role as VaultRole])
);

// keccak256 of each event signature, e.g. PaidOut(bytes32,address,uint256,uint256,uint256,uint256)
const EVENT_BY_TOPIC = new Map<string, VaultEventType>([
  ['0xc854080e95d7c85c035cc175a665cdc361f05da9e601a54cc5287e8597d0ace0', VaultEventType.PAID_OUT],
  ['0x5af8184bef8e4b45eb9f6ed7734d04da38ced226495548f46e0c8ff8d7d9a524', VaultEventType.FUNDED],
  [
    '0xc0819c13be868895eb93e40eaceb96de976442fa1d404e5c55f14bb65a8c489a',
    VaultEventType.FEES_WITHDRAWN
  ],
  [
    '0x41fdd680478135993bc53fb2ffaf9560951b57ef62ff6badd02b61e018b4f17f',
    VaultEventType.TREASURY_WITHDRAWN
  ],
  [
    '0xcc7996402bb976fd45495eab186aad671d8097ac5384ce62a1afc2d4e5218d9e',
    VaultEventType.EXCESS_RESCUED
  ],
  [
    '0xb78a0e6a65eba3e73167a03c43f0167ff65a71bffabeab84da57eb377260e42a',
    VaultEventType.FEE_RECIPIENTS_CHANGED
  ],
  [
    '0xe72c2e62968f9703eb6d9009a5e07fddcf80ee272a1116103fd39d93dd4366a3',
    VaultEventType.PAYOUT_LIMITS_CHANGED
  ],
  [
    '0x2f8788117e7eff1d82e926ec794901d17c78024a50270940304540a733656f0d',
    VaultEventType.ROLE_GRANTED
  ],
  [
    '0xf6391f5c32d9c69d2a47ea670b442974b53935d1edc7fd64eb21e047a839171b',
    VaultEventType.ROLE_REVOKED
  ],
  [
    '0xe5cd1c804f1c9cc6d7009e4c0fb532f0e2d8863524c3323a6b3790c3f80bf25c',
    VaultEventType.ADMIN_TRANSFER_STARTED
  ],
  [
    '0x97586dd40e8ea4f4b479c6fcc33a1303433feb907f90f6899c537ad85b0f6521',
    VaultEventType.ADMIN_TRANSFER_CANCELLED
  ],
  [
    '0xf8ccb027dfcd135e000e9d45e6cc2d662578a8825d4c45b5e32e0adf67e79ec6',
    VaultEventType.ADMIN_TRANSFERRED
  ],
  [
    '0x9e3a5e37224532dea67b89face185703738a228a6e8a23dee546960180d3be64',
    VaultEventType.PAUSED_STATE_CHANGED
  ]
]);

export interface RawLog {
  topics: string[];
  data: string;
  blockNumber: string;
  logIndex: string;
  transactionHash: string;
}

const WORD_HEX = 64;

// BigInt literals need ES2020; the project targets ES2017
const ZERO = BigInt(0);
const TEN = BigInt(10);

export function isNonZero(word: string): boolean {
  return wordToBigInt(word) !== ZERO;
}

export function words(data: string): string[] {
  const hex = data.startsWith('0x') ? data.slice(2) : data;
  return Array.from({ length: Math.floor(hex.length / WORD_HEX) }, (_, i) =>
    hex.slice(i * WORD_HEX, (i + 1) * WORD_HEX)
  );
}

export function wordToAddress(word: string): string {
  const hex = word.startsWith('0x') ? word.slice(2) : word;
  return `0x${hex.slice(-40)}`;
}

export function wordToBigInt(word: string): bigint {
  return BigInt(`0x${word.startsWith('0x') ? word.slice(2) || '0' : word || '0'}`);
}

// Token units to a decimal string without float rounding: 40000000, 6 -> "40"
export function formatUnits(value: bigint, decimals: number): string {
  const base = TEN ** BigInt(decimals);
  const whole = value / base;
  const frac = (value % base).toString().padStart(decimals, '0').replace(/0+$/, '');
  return frac ? `${whole}.${frac}` : whole.toString();
}

export function encodeHasRole(role: VaultRole, account: string): string {
  return `${SELECTOR.hasRole}${ROLE_HASH[role].slice(2)}${account.slice(2).toLowerCase().padStart(WORD_HEX, '0')}`;
}

type Decoder = (
  topics: string[],
  data: string[],
  amount: (w: string) => string
) => Partial<VaultEventDto>;

const addressAmount: Decoder = (t, d, amount) => ({
  account: wordToAddress(t[1]),
  amount: amount(d[0])
});
const twoAddresses: Decoder = (t) => ({
  account: wordToAddress(t[1]),
  counterparty: wordToAddress(t[2])
});
const roleChange: Decoder = (t) => ({
  role: ROLE_BY_HASH.get(t[1]),
  account: wordToAddress(t[2]),
  counterparty: wordToAddress(t[3])
});

const DECODERS: Record<VaultEventType, Decoder> = {
  [VaultEventType.PAID_OUT]: (t, d, amount) => ({
    account: wordToAddress(t[2]),
    amount: amount(d[0]),
    secondaryAmount: amount(d[1])
  }),
  [VaultEventType.FUNDED]: addressAmount,
  [VaultEventType.FEES_WITHDRAWN]: addressAmount,
  [VaultEventType.TREASURY_WITHDRAWN]: addressAmount,
  [VaultEventType.EXCESS_RESCUED]: addressAmount,
  [VaultEventType.FEE_RECIPIENTS_CHANGED]: twoAddresses,
  [VaultEventType.PAYOUT_LIMITS_CHANGED]: (_, d, amount) => ({
    amount: amount(d[0]),
    secondaryAmount: amount(d[1])
  }),
  [VaultEventType.ROLE_GRANTED]: roleChange,
  [VaultEventType.ROLE_REVOKED]: roleChange,
  [VaultEventType.ADMIN_TRANSFER_STARTED]: twoAddresses,
  [VaultEventType.ADMIN_TRANSFER_CANCELLED]: (t) => ({ account: wordToAddress(t[1]) }),
  [VaultEventType.ADMIN_TRANSFERRED]: twoAddresses,
  [VaultEventType.PAUSED_STATE_CHANGED]: (_, d) => ({ paused: isNonZero(d[0]) })
};

// Decodes a vault log, or returns null for an event this page does not show
export function decodeVaultLog(log: RawLog, decimals: number): VaultEventDto | null {
  const type = EVENT_BY_TOPIC.get(log.topics[0]?.toLowerCase() ?? '');
  if (!type) return null;
  const amount = (w: string) => formatUnits(wordToBigInt(w), decimals);
  return {
    type,
    block: Number(BigInt(log.blockNumber)),
    logIndex: Number(BigInt(log.logIndex)),
    txHash: log.transactionHash,
    ...DECODERS[type](log.topics, words(log.data), amount)
  };
}
