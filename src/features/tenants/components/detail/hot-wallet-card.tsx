import { ZCard, ZCardBody, ZCardHeader, ZKv } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import type { TenantDto } from '../../api/types';
import { EMPTY_VALUE } from '../../constants';
import { CopyField } from '../shared/copy-field';
import { ToastButton } from '../shared/toast-button';

export function HotWalletCard({ tenant }: { tenant: TenantDto }) {
  const usdt = tenant.hotWalletUsdt;
  return (
    <ZCard aria-label='Ví nóng'>
      <ZCardHeader
        title='Ví nóng'
        action={
          <ToastButton size='sm' message='Nạp gas cho ví nóng' disabled={usdt === undefined}>
            Nạp gas
          </ToastButton>
        }
      />
      <ZCardBody className='gap-4'>
        {usdt === undefined ? (
          <p className='text-z-muted m-0 text-[13px]'>Ví nóng được tạo khi mở sàn cho đại lý.</p>
        ) : (
          <>
            <div className='text-[13px]'>
              <ZKv label='Số dư' value={`${formatAmount(usdt)} USDT`} />
              <ZKv
                label='Gas'
                value={
                  tenant.hotWalletGasBnb === undefined
                    ? EMPTY_VALUE
                    : `${formatAmount(tenant.hotWalletGasBnb, 3)} BNB`
                }
              />
              <ZKv
                label='Rút đang chạy'
                value={`${tenant.runningWithdrawalCount ?? 0} lệnh · ${formatAmount(tenant.runningWithdrawalUsdt)} USDT`}
              />
            </div>
            {tenant.hotWalletAddress && (
              <div>
                <label
                  htmlFor='hot-wallet-address'
                  className='mb-2 block text-[13px] font-semibold'
                >
                  Địa chỉ ví
                </label>
                <CopyField
                  id='hot-wallet-address'
                  value={tenant.hotWalletAddress}
                  label='địa chỉ ví'
                />
              </div>
            )}
          </>
        )}
      </ZCardBody>
    </ZCard>
  );
}
