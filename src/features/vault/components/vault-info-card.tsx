import { ZCard, ZCardBody, ZCardHeader, ZKv, type ZSpan } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import type { VaultSnapshotDto } from '../api/types';
import { VAULT_ASSET, ZERO_ADDRESS } from '../constants';
import { VaultAddress } from './vault-address';

const money = (v: string) => `${formatAmount(v)} ${VAULT_ASSET}`;

export function VaultInfoCard({ snapshot, span }: { snapshot: VaultSnapshotDto; span?: ZSpan }) {
  const addr = (a: string) => <VaultAddress address={a} explorerUrl={snapshot.explorerUrl} />;
  return (
    <ZCard span={span} aria-label='Thông tin vault'>
      <ZCardHeader title='Thông tin vault' />
      <ZCardBody className='gap-4'>
        <div className='text-[13px]'>
          <ZKv label='Đã chi từ trước tới nay' value={money(snapshot.totalPaidOut)} />
          <ZKv label='Phí chờ rút' value={money(snapshot.pendingFees)} />
          <ZKv label='Mạng' value={`${snapshot.network} (chain ${snapshot.chainId})`} />
          <ZKv label='Hợp đồng vault' value={addr(snapshot.vault)} />
          <ZKv label='Token chi trả' value={addr(snapshot.token)} />
          {snapshot.pendingAdmin.toLowerCase() !== ZERO_ADDRESS && (
            <ZKv label='Chờ nhận quyền admin' value={addr(snapshot.pendingAdmin)} />
          )}
        </div>
        <p className='text-z-muted m-0 text-[12px]'>
          Hệ thống giám sát (vault-watchdog) tự tạm dừng vault khi một lệnh chi không có trong sổ
          hoặc tổng chi trong 1 giờ vượt hạn mức. Chỉ ví admin mở lại được.
        </p>
      </ZCardBody>
    </ZCard>
  );
}
