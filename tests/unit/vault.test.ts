import { describe, expect, it } from 'bun:test';
import {
  VaultEventType,
  VaultRole,
  type VaultAccountDto,
  type VaultSnapshotDto
} from '@/features/vault/api/types';
import { ZERO_ADDRESS } from '@/features/vault/constants';
import { buildVaultWarnings, VaultWarningLevel } from '@/features/vault/lib/warnings';
import { decodeVaultLog, encodeHasRole, formatUnits, ROLE_HASH } from '@/features/vault/server/abi';

const word = (hex: string) => hex.replace(/^0x/, '').padStart(64, '0');
const RECIPIENT = '0x3996d1e25b279a7e48e2fa831813a61866c66eb7';
const ADMIN = '0x5def3cbbcdf13723cfcbe04757ddc35414f88a8e';

describe('vault abi decoding', () => {
  it('formats token units without float rounding', () => {
    expect(formatUnits(BigInt(40_000_000), 6)).toBe('40');
    expect(formatUnits(BigInt(39_800_000), 6)).toBe('39.8');
    expect(formatUnits(BigInt(1), 18)).toBe('0.000000000000000001');
  });

  it('decodes a PaidOut log (real testnet payout PO-000005)', () => {
    const e = decodeVaultLog(
      {
        topics: [
          '0xc854080e95d7c85c035cc175a665cdc361f05da9e601a54cc5287e8597d0ace0',
          `0x${'ab'.repeat(32)}`,
          `0x${word(RECIPIENT)}`
        ],
        data: `0x${word((40_000_000).toString(16))}${word((39_800_000).toString(16))}${word('c350')}${word('249f0')}`,
        blockNumber: '0x8ea5b4d',
        logIndex: '0x2',
        transactionHash: '0x909a'
      },
      6
    );
    expect(e).toMatchObject({
      type: VaultEventType.PAID_OUT,
      account: RECIPIENT,
      amount: '40',
      secondaryAmount: '39.8',
      block: 0x8ea5b4d,
      logIndex: 2
    });
  });

  it('decodes a role grant and skips unknown events', () => {
    const grant = decodeVaultLog(
      {
        topics: [
          '0x2f8788117e7eff1d82e926ec794901d17c78024a50270940304540a733656f0d',
          ROLE_HASH[VaultRole.RELAYER],
          `0x${word(RECIPIENT)}`,
          `0x${word(ADMIN)}`
        ],
        data: '0x',
        blockNumber: '0x1',
        logIndex: '0x0',
        transactionHash: '0x01'
      },
      6
    );
    expect(grant).toMatchObject({
      type: VaultEventType.ROLE_GRANTED,
      role: VaultRole.RELAYER,
      account: RECIPIENT,
      counterparty: ADMIN
    });
    expect(
      decodeVaultLog(
        {
          topics: [`0x${'00'.repeat(32)}`],
          data: '0x',
          blockNumber: '0x1',
          logIndex: '0x0',
          transactionHash: '0x'
        },
        6
      )
    ).toBeNull();
  });

  it('encodes hasRole calldata', () => {
    expect(encodeHasRole(VaultRole.PAUSER, ADMIN)).toBe(
      `0x91d14854${ROLE_HASH[VaultRole.PAUSER].slice(2)}${word(ADMIN)}`
    );
  });
});

function snapshot(
  over: Partial<VaultSnapshotDto>,
  accounts: VaultAccountDto[] = []
): VaultSnapshotDto {
  return {
    network: 'BSC Testnet',
    chainId: 97,
    explorerUrl: 'https://testnet.bscscan.com',
    vault: '0xv',
    token: '0xt',
    paused: false,
    maxPayout: '200',
    dailyLimit: '1000',
    remainingDaily: '1000',
    available: '5000',
    totalPaidOut: '0',
    pendingFees: '0',
    admin: ADMIN,
    pendingAdmin: ZERO_ADDRESS,
    accounts,
    events: [],
    scannedFromBlock: 0,
    missingRanges: [],
    headBlock: 0,
    readAt: '',
    ...over
  };
}

describe('vault warnings', () => {
  it('is quiet for a healthy vault', () => {
    const relayer = {
      label: 'Relayer',
      address: RECIPIENT,
      roles: [VaultRole.RELAYER],
      gasBnb: '0.004'
    };
    expect(buildVaultWarnings(snapshot({}, [relayer]))).toEqual([]);
  });

  it('flags pause and pending admin as critical, mixed admin keys and low gas as warnings', () => {
    const admin = {
      label: 'Deployer',
      address: ADMIN,
      roles: [VaultRole.ADMIN, VaultRole.RELAYER],
      gasBnb: '1'
    };
    const pauser = {
      label: 'Pauser',
      address: RECIPIENT,
      roles: [VaultRole.PAUSER],
      gasBnb: '0.0001'
    };
    const levels = buildVaultWarnings(
      snapshot({ paused: true, pendingAdmin: RECIPIENT }, [admin, pauser])
    ).map((w) => [w.key, w.level]);
    expect(levels).toEqual([
      ['paused', VaultWarningLevel.CRITICAL],
      ['pending-admin', VaultWarningLevel.CRITICAL],
      [`admin-mixed-${ADMIN}`, VaultWarningLevel.WARN],
      [`gas-${RECIPIENT}`, VaultWarningLevel.WARN]
    ]);
  });
});
