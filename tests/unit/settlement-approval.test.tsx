import { describe, expect, it } from 'bun:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { ExplorerChain } from '@/features/payout/components/tx-hash-link';
import {
  SettlementSource,
  SettlementStatus,
  type SettlementDto
} from '@/features/settlements/api/types';
import { ReleaseSummary } from '@/features/settlements/components/release-summary';
import { SettlementDetail } from '@/features/settlements/components/settlement-detail';

const paid: SettlementDto = {
  id: 's1',
  tenantId: 't1',
  tenantCode: 'acme',
  lastDay: '2026-12-20',
  cutoff: '2026-12-21T00:00:00Z',
  source: SettlementSource.MANUAL,
  status: SettlementStatus.OPEN,
  expectedUsd: '100',
  shares: { f0: '20', f1: '30', f2: '50' },
  release: { amountUsd: '90', alreadyAvailableUsd: '10', recalledUsd: '0' },
  paidUsd: '105',
  carriedUsd: '0',
  outstandingUsd: '0',
  tradeCount: 1,
  clawbackCount: 0,
  note: '',
  createdAt: '2026-12-21T03:00:00Z',
  payments: [
    { id: 'p1', amountUsd: '105', reference: 'FT1', note: '', paidAt: '2026-12-22T03:00:00Z' }
  ]
};

const detail = (settlement: SettlementDto, canManage = true, explorer?: ExplorerChain) =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <SettlementDetail
        settlement={settlement}
        tenantName='Acme'
        canManage={canManage}
        explorer={explorer}
      />
    </QueryClientProvider>
  );

const VOID = 'Huỷ khoản FT1';
const APPROVE = 'Duyệt và giải ngân';

describe('settlement approval', () => {
  it('waits for a super admin once the broker has paid', () => {
    const html = detail(paid);
    for (const text of ['Đủ tiền, chờ duyệt', APPROVE, VOID]) expect(html).toContain(text);
    const viewer = detail(paid, false);
    for (const text of [APPROVE, VOID]) expect(viewer).not.toContain(text);
  });

  it('cannot be approved while underpaid, nor changed after the release', () => {
    const owing = detail({ ...paid, paidUsd: '5', outstandingUsd: '95' });
    expect(owing).toContain('Ghi khoản sàn trả');
    expect(owing).not.toContain(APPROVE);
    const released = detail({ ...paid, status: SettlementStatus.RELEASED });
    for (const text of [APPROVE, VOID]) expect(released).not.toContain(text);
  });

  it('offers no void for a payment read from the chain, only its transaction', () => {
    const hash = `0x${'ab'.repeat(32)}`;
    const chain = { ...paid.payments[0], id: 'p2', reference: hash.toUpperCase(), txHash: hash };
    const withChain = { ...paid, payments: [...paid.payments, chain] };
    const html = detail(withChain, true, ExplorerChain.BSC_TESTNET);
    expect(html.match(/aria-label="Huỷ khoản [^"]*"/g)).toEqual([`aria-label="${VOID}"`]);
    expect(html).toContain(`https://testnet.bscscan.com/tx/${hash}`);
    // No link while the chain is unknown
    expect(detail(withChain)).not.toContain('/tx/');
  });

  it('shows the moment a realtime settlement ends, not only its day', () => {
    const cutoff = '2026-12-20T20:15:00Z';
    const realtime = detail({ ...paid, source: SettlementSource.REALTIME, cutoff });
    for (const text of ['20/12/2026 20:15 UTC', '21/12/2026 03:15'])
      expect(realtime).toContain(text);
    expect(detail(paid)).not.toContain('UTC');
  });

  it('asks with the amount that moves, the split and the credit left', () => {
    const html = renderToStaticMarkup(<ReleaseSummary settlement={paid} />);
    for (const text of ['90.00 USD', '20.00', '30.00', '50.00', '5.00 USD'])
      expect(html).toContain(text);
  });
});
