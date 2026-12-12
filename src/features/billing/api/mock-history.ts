// Sample billing history derived from the shared subscription catalog; no billing backend yet
import { MOCK_PLANS, MOCK_SUBSCRIPTIONS } from '@/features/subscriptions/api/mock';
import { SubscriptionStatus } from '@/features/subscriptions/api/types';
import { monthlyPriceOf, round2 } from '../utils';
import { MrrSegmentDto, PaymentMethodDto, PaymentMethodKind, RevenueShareDto } from './types';

export const BILLING_AS_OF = '2026-11-29';
export const BILLING_MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

export const planById = new Map(MOCK_PLANS.map((p) => [p.id, p]));
export const subscriptionByTenant = new Map(MOCK_SUBSCRIPTIONS.map((s) => [s.tenantCode, s]));

const UNPAID_STATUSES = new Set([SubscriptionStatus.TRIALING, SubscriptionStatus.CANCELED]);

// Exness ran a Starter pilot before signing the yearly Growth contract
const PILOT_SEGMENTS: MrrSegmentDto[] = [
  {
    tenantCode: 'exness',
    planId: 'plan_starter',
    monthlyUsd: 490,
    from: '2026-05-15',
    to: '2026-10-02'
  }
];

export const MOCK_MRR_SEGMENTS: MrrSegmentDto[] = [
  ...PILOT_SEGMENTS,
  ...MOCK_SUBSCRIPTIONS.filter((s) => !UNPAID_STATUSES.has(s.status)).flatMap((s) => {
    const plan = planById.get(s.planId);
    return plan
      ? [
          {
            tenantCode: s.tenantCode,
            planId: s.planId,
            monthlyUsd: monthlyPriceOf(s, plan),
            from: s.startedAt
          }
        ]
      : [];
  })
];

// Processed commission per month and tenant (USD); November is month-to-date
const PROCESSED_COMMISSION_USD: Record<string, Record<string, number>> = {
  '2026-06': { exness: 1370 },
  '2026-07': { exness: 2560 },
  '2026-08': { exness: 3950 },
  '2026-09': { exness: 5473.33 },
  '2026-10': { exness: 13870, sanb: 2851.2 },
  '2026-11': { exness: 15206.4, sanb: 3120 }
};

// Rate of the plan the tenant was on during that month
function shareRate(tenantCode: string, month: string): number {
  const segment = MOCK_MRR_SEGMENTS.find(
    (s) =>
      s.tenantCode === tenantCode &&
      s.from.slice(0, 7) <= month &&
      (!s.to || month < s.to.slice(0, 7))
  );
  return planById.get(segment?.planId ?? '')?.revenueSharePct ?? 0;
}

export const MOCK_REVENUE_SHARE: RevenueShareDto[] = Object.entries(
  PROCESSED_COMMISSION_USD
).flatMap(([month, byTenant]) =>
  Object.entries(byTenant).map(([tenantCode, commissionUsd]) => {
    const ratePct = shareRate(tenantCode, month);
    return {
      month,
      tenantCode,
      ratePct,
      commissionUsd,
      amountUsd: round2((commissionUsd * ratePct) / 100)
    };
  })
);

export const MOCK_PAYMENT_METHODS: Record<string, PaymentMethodDto> = {
  exness: {
    kind: PaymentMethodKind.BANK_TRANSFER,
    label: 'Chuyển khoản ngân hàng',
    detail: 'Theo hoá đơn, net 30'
  },
  sanb: {
    kind: PaymentMethodKind.CARD,
    label: 'Visa •••• 4242',
    detail: 'Hết hạn 09/27 · lần trừ gần nhất bị từ chối'
  },
  sanc: {
    kind: PaymentMethodKind.NONE,
    label: 'Chưa có phương thức',
    detail: 'Cần thêm trước khi hết dùng thử'
  }
};
