// Sample invoices whose amounts derive from the shared plans, subscriptions and revenue share
import { monthLabel, monthlyPriceOf, round2 } from '../utils';
import { MOCK_REVENUE_SHARE, planById, subscriptionByTenant } from './mock-history';
import {
  InvoiceDto,
  InvoiceLineDto,
  InvoiceLineKind,
  InvoiceStatus,
  PaymentMethodKind,
  PaymentOutcome
} from './types';

function planFee(tenantCode: string, months: number): InvoiceLineDto {
  const sub = subscriptionByTenant.get(tenantCode);
  const plan = sub && planById.get(sub.planId);
  if (!sub || !plan)
    return { kind: InvoiceLineKind.PLAN_FEE, description: 'Phí gói', amountUsd: 0 };
  const unit = monthlyPriceOf(sub, plan);
  const custom = sub.customPriceUsd ? ' · giá thoả thuận' : '';
  return {
    kind: InvoiceLineKind.PLAN_FEE,
    description: `Gói ${plan.name}${custom} · ${months} tháng`,
    quantity: months,
    unitAmountUsd: unit,
    amountUsd: round2(unit * months)
  };
}

function revenueShare(tenantCode: string, month: string): InvoiceLineDto {
  const row = MOCK_REVENUE_SHARE.find((r) => r.tenantCode === tenantCode && r.month === month);
  return {
    kind: InvoiceLineKind.REVENUE_SHARE,
    description: `Chia sẻ doanh thu ${monthLabel(month)}`,
    ratePct: row?.ratePct ?? 0,
    baseUsd: row?.commissionUsd ?? 0,
    amountUsd: row?.amountUsd ?? 0
  };
}

const adjustment = (description: string, amountUsd: number): InvoiceLineDto => ({
  kind: InvoiceLineKind.ADJUSTMENT,
  description,
  amountUsd: round2(amountUsd)
});

const total = (lines: InvoiceLineDto[]): number =>
  round2(lines.reduce((a, l) => a + l.amountUsd, 0));

const EXNESS_ANNUAL = [planFee('exness', 12)];
const SANB_OCT = [planFee('sanb', 1)];
const SANB_NOV = [
  planFee('sanb', 1),
  revenueShare('sanb', '2026-10'),
  adjustment('Bù SLA: webhook lệnh gián đoạn 14/11', -24.5)
];
const SANC_FIRST = [planFee('sanc', 1)];
const SANC_DISCOUNT = -round2(total(SANC_FIRST) * 0.1);

export const MOCK_INVOICES: InvoiceDto[] = [
  {
    id: 'inv_0122',
    number: 'INV-2026-0122',
    tenantCode: 'sanc',
    periodStart: '2026-12-06',
    periodEnd: '2027-01-05',
    issuedAt: '2026-12-06',
    dueAt: '2026-12-13',
    status: InvoiceStatus.DRAFT,
    lines: [...SANC_FIRST, adjustment('Ưu đãi chuyển đổi từ dùng thử (−10%)', SANC_DISCOUNT)],
    payments: [],
    note: 'Chỉ phát hành nếu sàn chuyển đổi khi hết dùng thử.'
  },
  {
    id: 'inv_0121',
    number: 'INV-2026-0121',
    tenantCode: 'exness',
    periodStart: '2026-11-01',
    periodEnd: '2026-11-30',
    issuedAt: '2026-12-01',
    dueAt: '2026-12-31',
    status: InvoiceStatus.DRAFT,
    lines: [revenueShare('exness', '2026-11')],
    payments: [],
    note: 'Tạm tính, chốt khi đóng sao kê tháng 11.'
  },
  {
    id: 'inv_0115',
    number: 'INV-2026-0115',
    tenantCode: 'sanb',
    periodStart: '2026-11-20',
    periodEnd: '2026-12-19',
    issuedAt: '2026-11-20',
    dueAt: '2026-11-27',
    status: InvoiceStatus.OVERDUE,
    lines: SANB_NOV,
    payments: [
      {
        id: 'pay_0115_2',
        at: '2026-11-28',
        amountUsd: total(SANB_NOV),
        method: PaymentMethodKind.CARD,
        outcome: PaymentOutcome.FAILED,
        reference: 'ch_3QkB28',
        note: 'Tự động thử lại: thẻ bị từ chối'
      },
      {
        id: 'pay_0115_1',
        at: '2026-11-27',
        amountUsd: total(SANB_NOV),
        method: PaymentMethodKind.CARD,
        outcome: PaymentOutcome.FAILED,
        reference: 'ch_3QjZ91',
        note: 'Không đủ số dư'
      }
    ]
  },
  {
    id: 'inv_0114',
    number: 'INV-2026-0114',
    tenantCode: 'sanb',
    periodStart: '2026-11-20',
    periodEnd: '2026-12-19',
    issuedAt: '2026-11-20',
    dueAt: '2026-11-27',
    status: InvoiceStatus.VOID,
    lines: [planFee('sanb', 1)],
    payments: [],
    note: 'Phát hành trùng, thay bằng INV-2026-0115.'
  },
  {
    id: 'inv_0103',
    number: 'INV-2026-0103',
    tenantCode: 'exness',
    periodStart: '2026-10-01',
    periodEnd: '2026-10-31',
    issuedAt: '2026-11-01',
    dueAt: '2026-12-01',
    status: InvoiceStatus.SENT,
    lines: [revenueShare('exness', '2026-10')],
    payments: []
  },
  {
    id: 'inv_0098',
    number: 'INV-2026-0098',
    tenantCode: 'sanb',
    periodStart: '2026-10-20',
    periodEnd: '2026-11-19',
    issuedAt: '2026-10-20',
    dueAt: '2026-10-27',
    status: InvoiceStatus.PAID,
    lines: SANB_OCT,
    payments: [
      {
        id: 'pay_0098_1',
        at: '2026-10-24',
        amountUsd: total(SANB_OCT),
        method: PaymentMethodKind.CARD,
        outcome: PaymentOutcome.SUCCEEDED,
        reference: 'ch_3PxA47'
      }
    ]
  },
  {
    id: 'inv_0091',
    number: 'INV-2026-0091',
    tenantCode: 'exness',
    periodStart: '2026-10-02',
    periodEnd: '2027-10-01',
    issuedAt: '2026-10-02',
    dueAt: '2026-10-16',
    status: InvoiceStatus.PAID,
    lines: EXNESS_ANNUAL,
    payments: [
      {
        id: 'pay_0091_1',
        at: '2026-10-09',
        amountUsd: total(EXNESS_ANNUAL),
        method: PaymentMethodKind.BANK_TRANSFER,
        outcome: PaymentOutcome.SUCCEEDED,
        reference: 'FT26282-0091'
      }
    ]
  }
];
