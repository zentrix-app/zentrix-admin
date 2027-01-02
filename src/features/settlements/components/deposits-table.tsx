import { ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import type { DepositDto } from '../api/types';
import { DepositRow, type DepositActions } from './deposit-row';

interface DepositsTableProps {
  rows: DepositDto[];
  tenants: Map<string, TenantDto>;
  actions?: DepositActions;
  // The next page is still on its way
  stale: boolean;
}

export function DepositsTable({ rows, tenants, actions, stale }: DepositsTableProps) {
  return (
    <ZTable cards wrapperClassName='mt-3' aria-busy={stale || undefined}>
      <thead>
        <tr>
          <ZTh>Sàn</ZTh>
          <ZTh>Ví gửi</ZTh>
          <ZTh align='right'>Số tiền (USDT)</ZTh>
          <ZTh align='right'>Chưa dùng</ZTh>
          <ZTh>Nhận lúc</ZTh>
          <ZTh>Giao dịch</ZTh>
          <ZTh>Trạng thái</ZTh>
          {actions && (
            <ZTh align='right'>
              <span className='sr-only'>Thao tác</span>
            </ZTh>
          )}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <ZTd slot='full' colSpan={8} className='text-z-muted py-10 text-center text-[13px]'>
              Chưa có khoản USDT nào.
            </ZTd>
          </tr>
        )}
        {rows.map((d) => (
          <DepositRow key={d.id} deposit={d} tenants={tenants} actions={actions} />
        ))}
      </tbody>
    </ZTable>
  );
}
