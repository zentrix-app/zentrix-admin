import { Icons } from '@/components/icons';
import { ZButton, ZPill, ZTd } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { TenantCell } from '@/features/tenants/components/shared/tenant-cell';
import { formatDecimal } from '@/lib/decimal';
import { formatReportDay } from '@/lib/report-day';
import { utcDay } from '@/lib/utc-day';
import type { ReceivableDto, TenantAutomationDto } from '../api/types';
import { SETTLEMENT_MODE_META } from '../constants';
import { isPositive } from '../lib/money';
import { ReconciliationLink } from './reconciliation-link';

// How the broker is settled, and why its realtime releases stand still
function ModeCell({ automation }: { automation?: TenantAutomationDto }) {
  if (!automation) return '—';
  const meta = SETTLEMENT_MODE_META[automation.mode];
  return (
    <>
      <ZPill tone={meta.tone}>{meta.label}</ZPill>
      {automation.blockedDate && (
        <span className='text-z-warn-text mt-1.5 flex items-start gap-1.5 text-[11px] font-semibold'>
          <Icons.warning className='mt-px size-3.5 shrink-0' aria-hidden='true' />
          <span>
            Tạm dừng giải ngân realtime: sao kê ngày{' '}
            <ReconciliationLink day={automation.blockedDate} /> khác lệnh đã ghi nhận
          </span>
        </span>
      )}
    </>
  );
}

export interface ReceivableActions {
  onCreate: (tenantId: string) => void;
  onConfigure: (tenantId: string) => void;
}

interface ReceivableRowProps {
  row: ReceivableDto;
  tenant?: TenantDto;
  automation?: TenantAutomationDto;
  actions?: ReceivableActions;
}

export function ReceivableRow({ row: r, tenant, automation, actions }: ReceivableRowProps) {
  const name = tenant?.name ?? r.tenantCode;
  return (
    <tr>
      <ZTd
        slot='title'
        className='min-[760px]:min-w-[130px] whitespace-normal max-[760px]:font-semibold'
      >
        <TenantCell code={r.tenantCode} tenant={tenant} />
      </ZTd>
      <ZTd slot='full' className='whitespace-normal min-[760px]:min-w-[190px]'>
        <ModeCell automation={automation} />
      </ZTd>
      <ZTd slot='value' label='Còn thiếu' align='right' className='font-bold'>
        {formatDecimal(r.outstandingUsd)}
        {isPositive(r.creditUsd) && (
          <span className='text-z-up-text block text-[11px] font-semibold'>
            Sàn đang dư {formatDecimal(r.creditUsd)}
          </span>
        )}
        {automation && isPositive(automation.waitingUsd) && (
          <span className='text-z-info-text block text-[11px] font-semibold'>
            Đã nhận, chưa dùng {formatDecimal(automation.waitingUsd)}
          </span>
        )}
      </ZTd>
      <ZTd slot='start' label='Chưa vào kỳ' align='right'>
        {formatDecimal(r.unsettledUsd)}
        {r.oldestUnsettledAt && (
          <span className='text-z-muted block text-[11px]'>
            lệnh cũ nhất {formatReportDay(utcDay(Date.parse(r.oldestUnsettledAt)))}
          </span>
        )}
      </ZTd>
      <ZTd slot='end' label='Chờ đối soát' align='right'>
        {formatDecimal(r.heldUsd)}
      </ZTd>
      {actions && (
        <ZTd slot='full' align='right'>
          <span className='flex justify-end gap-2 min-[760px]:max-[1380px]:flex-col min-[760px]:max-[1380px]:items-end'>
            {isPositive(r.unsettledUsd) && (
              <ZButton size='sm' onClick={() => actions.onCreate(r.tenantId)}>
                Tạo kỳ
              </ZButton>
            )}
            {automation && (
              <ZButton
                size='sm'
                aria-label={`Cài đặt đối soát của ${name}`}
                onClick={() => actions.onConfigure(r.tenantId)}
              >
                Cài đặt
              </ZButton>
            )}
          </span>
        </ZTd>
      )}
    </tr>
  );
}
