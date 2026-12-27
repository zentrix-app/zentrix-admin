'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZTable,
  ZTd,
  ZTh
} from '@/components/zentrix/primitives';
import { TenantCell } from '@/features/tenants/components/shared/tenant-cell';
import type { TenantDto } from '@/features/tenants/api/types';
import { inScope } from '@/features/tenants/tenant-scope';
import { formatDecimal } from '@/lib/decimal';
import { hasFailed } from '@/lib/query-group';
import { utcDay } from '@/lib/utc-day';
import { formatReportDay } from '@/lib/report-day';
import { useReceivables } from '../api/queries';
import { isPositive } from '../lib/money';

interface ReceivablesCardProps {
  scope: string;
  tenants: Map<string, TenantDto>;
  // Commission waiting for each broker's payment, unless the strip above already tells the same figure
  showHeld: boolean;
  // Absent for admins who may not open a settlement
  onCreate?: (tenantId: string) => void;
}

// What each broker owes: trades in no settlement yet, plus unpaid open settlements
export function ReceivablesCard({ scope, tenants, showHeld, onCreate }: ReceivablesCardProps) {
  const query = useReceivables();
  const rows = (query.data ?? []).filter((r) => inScope(scope, r.tenantCode));
  return (
    <ZCard aria-label='Sàn còn phải trả'>
      <ZCardHeader title='Sàn còn phải trả' subtitle='Đơn vị USD' />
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
              <ZTh align='right'>Còn thiếu ở kỳ đang mở</ZTh>
              <ZTh align='right'>Chưa vào kỳ nào</ZTh>
              {showHeld && <ZTh align='right'>Hoa hồng chờ đối soát</ZTh>}
              <ZTh>Lệnh cũ nhất chưa vào kỳ</ZTh>
              {onCreate && (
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
              <tr key={r.tenantId}>
                <ZTd slot='title' className='max-[760px]:font-semibold'>
                  <TenantCell code={r.tenantCode} tenant={tenants.get(r.tenantCode)} />
                </ZTd>
                <ZTd slot='value' label='Còn thiếu' align='right' className='font-bold'>
                  {formatDecimal(r.outstandingUsd)}
                  {isPositive(r.creditUsd) && (
                    <span className='text-z-up-text block text-[11px] font-semibold'>
                      Sàn đang dư {formatDecimal(r.creditUsd)}
                    </span>
                  )}
                </ZTd>
                <ZTd slot='start' label='Chưa vào kỳ' align='right'>
                  {formatDecimal(r.unsettledUsd)}
                </ZTd>
                {showHeld && (
                  <ZTd slot='end' label='Chờ đối soát' align='right'>
                    {formatDecimal(r.heldUsd)}
                  </ZTd>
                )}
                <ZTd slot='start' label='Lệnh cũ nhất' className='text-z-muted text-[12px]'>
                  {r.oldestUnsettledAt
                    ? formatReportDay(utcDay(Date.parse(r.oldestUnsettledAt)))
                    : '—'}
                </ZTd>
                {onCreate && (
                  <ZTd slot='end' align='right'>
                    {isPositive(r.unsettledUsd) && (
                      <ZButton size='sm' onClick={() => onCreate(r.tenantId)}>
                        Tạo kỳ
                      </ZButton>
                    )}
                  </ZTd>
                )}
              </tr>
            ))}
          </tbody>
        </ZTable>
      )}
    </ZCard>
  );
}
