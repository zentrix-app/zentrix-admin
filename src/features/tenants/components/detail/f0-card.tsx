import {
  ZAvatar,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZKv,
  ZPill,
  zText
} from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';
import { EMPTY_VALUE } from '../../constants';
import { formatDate } from '../../utils/format';

const KV_LABEL = 'text-[12px]';

export function F0Card({ tenant: { f0, f0Count } }: { tenant: TenantDto }) {
  return (
    <ZCard aria-label='Tổng đại lý F0' className='h-full'>
      <ZCardHeader title='Tổng đại lý F0' action={<ZPill tone='neu'>{f0Count} F0</ZPill>} />
      <ZCardBody className='gap-3.5'>
        {f0 ? (
          <>
            <div className='flex items-center gap-3'>
              <ZAvatar initials={f0.initials} tone={1} />
              <div className='min-w-0'>
                <div className='font-semibold'>{f0.name}</div>
                <div className='text-z-muted truncate text-[11px]'>
                  {f0.email ?? 'Chưa đăng nhập Zentrix'}
                </div>
              </div>
            </div>
            <div>
              <ZKv
                label={<span className={KV_LABEL}>Mã khách bên sàn</span>}
                value={<span className={zText.mono}>{f0.brokerClientId}</span>}
              />
              <ZKv
                label={<span className={KV_LABEL}>Làm F0 từ</span>}
                value={
                  <span className='text-[12px]'>
                    {f0.since ? formatDate(f0.since) : EMPTY_VALUE}
                  </span>
                }
              />
            </div>
            {f0Count > 1 && (
              <p className='text-z-muted m-0 text-[12px]'>
                Và {f0Count - 1} F0 khác, xem ở danh sách thành viên.
              </p>
            )}
          </>
        ) : (
          <p className='text-z-muted m-0 text-[13px]'>
            Sàn chưa có tổng đại lý F0. F0 hiện ở đây khi sàn gửi dữ liệu tuyến.
          </p>
        )}
      </ZCardBody>
    </ZCard>
  );
}
