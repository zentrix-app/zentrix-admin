'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import { ZCard, ZCardBody, ZCardHeader, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { inScope } from '@/features/tenants/tenant-scope';
import { hasFailed } from '@/lib/query-group';
import { useReceivables } from '../api/queries';
import type { SettlementAutomationDto } from '../api/types';
import { ReceivableRow, type ReceivableActions } from './receivable-row';

interface ReceivablesCardProps {
  scope: string;
  tenants: Map<string, TenantDto>;
  automation?: SettlementAutomationDto;
  // Absent for admins who may not change settlements
  actions?: ReceivableActions;
}

// What each broker owes: trades in no settlement yet, plus unpaid open settlements
export function ReceivablesCard({ scope, tenants, automation, actions }: ReceivablesCardProps) {
  const query = useReceivables();
  const rows = (query.data ?? []).filter((r) => inScope(scope, r.tenantCode));
  return (
    <ZCard aria-label='Sàn còn phải trả'>
      <ZCardHeader
        title='Sàn còn phải trả'
        subtitle='Đơn vị USD. Hoa hồng chờ đối soát chuyển sang khả dụng khi sàn trả đủ kỳ và quản trị cấp cao duyệt. Sàn Realtime không cần duyệt.'
      />
      {hasFailed(query) ? (
        <ZCardBody>
          <LoadError title='Không tải được số sàn còn phải trả' query={query} />
        </ZCardBody>
      ) : query.isLoading ? (
        <Skeleton className='m-6 h-28 rounded-xl' />
      ) : (
        <ZTable cards wrapperClassName='mt-3 pb-2'>
          <thead>
            <tr>
              <ZTh>Sàn</ZTh>
              <ZTh>Cách đối soát</ZTh>
              <ZTh align='right'>Còn thiếu ở kỳ đang mở</ZTh>
              <ZTh align='right'>Chưa vào kỳ nào</ZTh>
              <ZTh align='right'>Hoa hồng chờ đối soát</ZTh>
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
                <ZTd slot='full' colSpan={6} className='text-z-muted py-10 text-center text-[13px]'>
                  Chưa có sàn nào phải trả.
                </ZTd>
              </tr>
            )}
            {rows.map((r) => (
              <ReceivableRow
                key={r.tenantId}
                row={r}
                tenant={tenants.get(r.tenantCode)}
                automation={automation?.byTenant.get(r.tenantId)}
                actions={actions}
              />
            ))}
          </tbody>
        </ZTable>
      )}
    </ZCard>
  );
}
