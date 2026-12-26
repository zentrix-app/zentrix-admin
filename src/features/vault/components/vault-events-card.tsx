'use client';

import {
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZPill,
  ZTable,
  ZTd,
  ZTh,
  type ZSpan
} from '@/components/zentrix/primitives';
import { ExplorerChain, TxHashLink } from '@/features/payout/components/tx-hash-link';
import type { VaultSnapshotDto } from '../api/types';
import { EVENT_LABEL, EVENT_TONE } from '../constants';
import { VaultEventDetail } from './vault-event-detail';
import { VaultMissingNote } from './vault-missing-note';

const BSC_TESTNET_CHAIN_ID = 97;
const MS_PER_SECOND = 1000;
const EMPTY_FULL = 'Chưa có sự kiện nào trong khoảng này.';
const EMPTY_PARTIAL = 'Không có sự kiện nào trong phần đã đọc được.';

const vnDateTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false
});

function formatTime(seconds?: number): string {
  return seconds === undefined ? '—' : vnDateTime.format(new Date(seconds * MS_PER_SECOND));
}

export function VaultEventsCard({ snapshot, span }: { snapshot: VaultSnapshotDto; span?: ZSpan }) {
  const chain =
    snapshot.chainId === BSC_TESTNET_CHAIN_ID ? ExplorerChain.BSC_TESTNET : ExplorerChain.BSC;
  const subtitle = `Từ block ${snapshot.scannedFromBlock.toLocaleString('en-US')} tới ${snapshot.headBlock.toLocaleString('en-US')}`;
  return (
    <ZCard span={span} aria-label='Sự kiện gần đây của vault'>
      <ZCardHeader title='Sự kiện gần đây' subtitle={subtitle} />
      <ZCardBody className='px-0 pb-2'>
        <VaultMissingNote ranges={snapshot.missingRanges} />
        {snapshot.events.length === 0 ? (
          <p className='text-z-muted m-0 px-6 py-4 text-[13px]'>
            {snapshot.missingRanges.length > 0 ? EMPTY_PARTIAL : EMPTY_FULL}
          </p>
        ) : (
          <ZTable>
            <thead>
              <tr>
                <ZTh>Thời gian</ZTh>
                <ZTh>Loại</ZTh>
                <ZTh>Chi tiết</ZTh>
                <ZTh align='right'>Tx</ZTh>
              </tr>
            </thead>
            <tbody>
              {snapshot.events.map((e) => (
                <tr key={`${e.txHash}-${e.logIndex}`}>
                  <ZTd className='text-z-muted'>{formatTime(e.timestamp)}</ZTd>
                  <ZTd>
                    <ZPill tone={EVENT_TONE[e.type]}>{EVENT_LABEL[e.type]}</ZPill>
                  </ZTd>
                  <ZTd>
                    <VaultEventDetail event={e} explorerUrl={snapshot.explorerUrl} />
                  </ZTd>
                  <ZTd align='right'>
                    <TxHashLink hash={e.txHash} chain={chain} />
                  </ZTd>
                </tr>
              ))}
            </tbody>
          </ZTable>
        )}
      </ZCardBody>
    </ZCard>
  );
}
