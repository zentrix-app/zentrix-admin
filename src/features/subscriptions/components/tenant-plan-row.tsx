import Link from 'next/link';
import { ZButton, ZPill, ZTd, ZTenantMark, zTextCol } from '@/components/zentrix/primitives';
import { PLAN_TIER_TONE } from '@/features/plans/constants';
import type { TenantDto } from '@/features/tenants/api/types';
import { tenantDetailHref } from '@/features/tenants/routes';
import { formatAmount } from '@/lib/format-number';
import { formatReportDay } from '@/lib/report-day';
import { SubscriptionStatus, type SubscriptionDto } from '../api/types';
import { BILLING_CYCLE_LABEL, SUBSCRIPTION_STATUS_META } from '../constants';
import { isLive } from '../schema';

const EMPTY_CELL = '—';

interface TenantPlanRowProps {
  tenant: TenantDto;
  subscription?: SubscriptionDto;
  // False until at least one plan exists
  canAssign: boolean;
  onEdit?: () => void;
  onCancel?: () => void;
}

// A trial starts charging when it ends; a paid period rolls over at its exclusive end
function nextPeriodText(sub: SubscriptionDto): string {
  if (sub.status === SubscriptionStatus.TRIALING && sub.trialEndsAt) {
    return `Hết dùng thử ${formatReportDay(sub.trialEndsAt)}`;
  }
  return `Từ ${formatReportDay(sub.currentPeriodEnd)}`;
}

export function TenantPlanRow(props: TenantPlanRowProps) {
  const { tenant, subscription: sub, canAssign, onEdit, onCancel } = props;
  const live = isLive(sub);
  const status = sub && SUBSCRIPTION_STATUS_META[sub.status];
  return (
    <tr>
      <ZTd className={zTextCol}>
        <Link
          href={tenantDetailHref(tenant.code)}
          className='text-z-fg flex items-center gap-3 pointer-coarse:min-h-11'
        >
          <ZTenantMark initial={tenant.initial} tone={tenant.markTone} />
          <span>
            <span className='block text-[13px] font-semibold'>{tenant.name}</span>
            <span className='text-z-muted font-mono text-[11px]'>{tenant.code}</span>
          </span>
        </Link>
      </ZTd>
      <ZTd>
        {sub ? (
          <ZPill tone={live ? PLAN_TIER_TONE[sub.planTier] : 'neu'}>{sub.planName}</ZPill>
        ) : (
          <span className='text-z-muted text-[12px]'>Chưa có gói</span>
        )}
      </ZTd>
      <ZTd>
        {status ? (
          <ZPill tone={status.tone} dot>
            {status.label}
          </ZPill>
        ) : (
          EMPTY_CELL
        )}
      </ZTd>
      <ZTd className='text-[12px]'>{live ? BILLING_CYCLE_LABEL[sub.cycle] : EMPTY_CELL}</ZTd>
      <ZTd className='text-[12px]'>{live ? nextPeriodText(sub) : EMPTY_CELL}</ZTd>
      <ZTd align='right'>
        {live ? (
          <>
            <span className='num block font-semibold'>${formatAmount(sub.monthlyPriceUsd)}</span>
            {sub.customPriceUsd !== undefined && (
              <span className='text-z-muted text-[11px]'>giá thoả thuận</span>
            )}
          </>
        ) : (
          EMPTY_CELL
        )}
      </ZTd>
      {onEdit && onCancel && (
        <ZTd align='right'>
          <span className='inline-flex gap-2'>
            <ZButton
              size='sm'
              disabled={!canAssign}
              title={canAssign ? undefined : 'Hãy tạo gói trước'}
              onClick={onEdit}
            >
              {live ? 'Đổi gói' : 'Gán gói'}
            </ZButton>
            {live && (
              <ZButton size='sm' variant='ghost' onClick={onCancel}>
                Huỷ gói
              </ZButton>
            )}
          </span>
        </ZTd>
      )}
    </tr>
  );
}
