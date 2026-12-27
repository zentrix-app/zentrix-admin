'use client';

import {
  ZCard,
  ZCardHeader,
  ZPill,
  ZTable,
  ZTd,
  ZTh,
  type ZSpan
} from '@/components/zentrix/primitives';
import { ZPager } from '@/components/zentrix/z-pager';
import { ZFilterSelect } from '@/components/zentrix/z-filter-select';
import type { TenantDto } from '@/features/tenants/api/types';
import { TenantCell } from '@/features/tenants/components/shared/tenant-cell';
import { formatDecimal } from '@/lib/decimal';
import { formatReportDay } from '@/lib/report-day';
import type { Page } from '@/lib/services/base.service';
import { cn } from '@/lib/utils';
import { SettlementStatus, type SettlementDto } from '../api/types';
import { settlementMeta, SETTLEMENT_STATUS_META } from '../constants';

const STATUS_OPTIONS = Object.values(SettlementStatus).map((s) => ({
  value: s,
  label: SETTLEMENT_STATUS_META[s].label
}));

interface SettlementsCardProps {
  data: Page<SettlementDto>;
  tenants: Map<string, TenantDto>;
  showTenant: boolean;
  status?: SettlementStatus;
  onStatusChange: (status?: SettlementStatus) => void;
  activeId?: string;
  onActivate: (id: string) => void;
  onPageChange: (page: number) => void;
  // The next page is still on its way
  stale: boolean;
  span: ZSpan;
}

export function SettlementsCard(props: SettlementsCardProps) {
  const { data, tenants, showTenant, status, onStatusChange, activeId, onActivate } = props;
  const { stale, span } = props;
  return (
    <ZCard span={span} aria-label='Kỳ đối soát' className='self-start'>
      <ZCardHeader
        title='Kỳ đối soát'
        subtitle='Kỳ tính theo ngày UTC'
        action={
          <ZFilterSelect
            ariaLabel='Lọc trạng thái kỳ'
            className='w-[170px]'
            anyLabel='Mọi trạng thái'
            value={status}
            onValueChange={onStatusChange}
            options={STATUS_OPTIONS}
          />
        }
      />
      <ZTable cards wrapperClassName='mt-3' aria-busy={stale || undefined}>
        <thead>
          <tr>
            <ZTh>Đến hết ngày</ZTh>
            {showTenant && <ZTh>Sàn</ZTh>}
            <ZTh align='right'>Phải trả</ZTh>
            <ZTh align='right'>Đã trả</ZTh>
            <ZTh align='right'>Còn thiếu</ZTh>
            <ZTh>Trạng thái</ZTh>
          </tr>
        </thead>
        <tbody>
          {data.items.length === 0 && (
            <tr>
              <ZTd
                slot='full'
                colSpan={showTenant ? 6 : 5}
                className='text-z-muted py-10 text-center text-[13px]'
              >
                Chưa có kỳ đối soát nào.
              </ZTd>
            </tr>
          )}
          {data.items.map((s) => {
            const active = s.id === activeId;
            const meta = settlementMeta(s);
            return (
              <tr
                key={s.id}
                onClick={() => onActivate(s.id)}
                className={cn('cursor-pointer', active && '[&>td]:bg-z-primary-softer')}
              >
                <ZTd slot='title'>
                  <button
                    type='button'
                    aria-current={active ? 'true' : undefined}
                    aria-label={`Xem kỳ đến ${formatReportDay(s.lastDay)} của ${tenants.get(s.tenantCode)?.name ?? s.tenantCode}`}
                    className='num cursor-pointer font-semibold'
                  >
                    {formatReportDay(s.lastDay)}
                  </button>
                </ZTd>
                {showTenant && (
                  <ZTd slot='start'>
                    <TenantCell code={s.tenantCode} tenant={tenants.get(s.tenantCode)} />
                  </ZTd>
                )}
                <ZTd slot='hidden' align='right'>
                  {formatDecimal(s.expectedUsd)}
                </ZTd>
                <ZTd slot='hidden' align='right'>
                  {formatDecimal(s.paidUsd)}
                </ZTd>
                <ZTd slot='value' label='Còn thiếu' align='right' className='font-bold'>
                  {formatDecimal(s.outstandingUsd)}
                </ZTd>
                <ZTd slot='end'>
                  <ZPill tone={meta.tone} dot>
                    {meta.label}
                  </ZPill>
                </ZTd>
              </tr>
            );
          })}
        </tbody>
      </ZTable>
      <ZPager
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        noun='kỳ'
        disabled={stale}
        onPageChange={props.onPageChange}
      />
    </ZCard>
  );
}
