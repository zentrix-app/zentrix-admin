import { ZCard, ZCardBody, ZCardHeader, ZKv, type ZSpan } from '@/components/zentrix/primitives';
import type { VaultSnapshotDto } from '../api/types';
import { ZERO_ADDRESS } from '../constants';
import { VaultAddress } from './vault-address';

const vnTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false
});

export function VaultInfoCard({ snapshot, span }: { snapshot: VaultSnapshotDto; span?: ZSpan }) {
  const addr = (a: string) => <VaultAddress address={a} explorerUrl={snapshot.explorerUrl} />;
  const pending =
    snapshot.pendingAdmin.toLowerCase() === ZERO_ADDRESS ? 'Không có' : addr(snapshot.pendingAdmin);
  return (
    <ZCard span={span} aria-label='Thông tin vault'>
      <ZCardHeader title='Thông tin vault' />
      <ZCardBody className='gap-4'>
        <div className='text-[13px]'>
          <ZKv label='Mạng' value={`${snapshot.network} (chain ${snapshot.chainId})`} />
          <ZKv label='Hợp đồng vault' value={addr(snapshot.vault)} />
          <ZKv label='Token chi trả' value={addr(snapshot.token)} />
          <ZKv label='Admin' value={addr(snapshot.admin)} />
          <ZKv label='Chờ nhận quyền admin' value={pending} />
          <ZKv label='Đọc lúc' value={vnTime.format(new Date(snapshot.readAt))} />
        </div>
        <p className='text-z-muted m-0 text-[12px]'>
          zentrix-vault-watchdog tự tạm dừng vault khi một lệnh chi không có trong sổ của broker-sim
          hoặc tổng chi trong 1 giờ vượt hạn mức. Chỉ ví admin mở lại được.
        </p>
      </ZCardBody>
    </ZCard>
  );
}
