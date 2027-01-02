import { z } from 'zod';
import { reportDay, reportInstant } from '@/lib/report-day';
import type { SettlementPaymentBody } from '@/lib/services/finance.types';
import { isDay, utcYesterday } from '@/lib/utc-day';
import { SettlementMode, type SettlementDto } from '../api/types';
import { centsToCover, isPositive, paymentExcess } from './money';

const MONEY_RE = /^\d{1,12}(\.\d{1,2})?$/;
const REFERENCE_MAX = 120;
const NOTE_MAX = 500;
const MIDDAY = '12:00:00';
export const WALLET_RE = /^0x[0-9a-fA-F]{40}$/;
export const WALLET_INVALID = 'Địa chỉ ví gồm 0x và 40 ký tự 0-9, a-f';
const WALLET_LABEL_MAX = 100;
export const EXCESS_UNCONFIRMED = 'Xác nhận phần dư, hoặc sửa lại số tiền';

const note = z.string().trim().max(NOTE_MAX, `Tối đa ${NOTE_MAX} ký tự`);

export const createSettlementSchema = z.object({
  tenantId: z.string().min(1, 'Chọn sàn'),
  // Empty settles until now
  cutoffDay: z
    .string()
    .refine((v) => !v || isDay(v), 'Ngày không hợp lệ')
    .refine((v) => v <= utcYesterday(), 'Chọn ngày trước hôm nay (UTC), hoặc để trống'),
  note
});

export type CreateSettlementValues = z.infer<typeof createSettlementSchema>;

export const settlementModeSchema = z.object({ mode: z.enum(SettlementMode) });

const walletLabel = z.string().trim().max(WALLET_LABEL_MAX, `Tối đa ${WALLET_LABEL_MAX} ký tự`);

export const brokerWalletSchema = z.object({
  address: z.string().trim().regex(WALLET_RE, WALLET_INVALID),
  label: walletLabel
});

export const assignDepositSchema = z.object({
  tenantId: z.string().min(1, 'Chọn sàn'),
  label: walletLabel
});

export function paymentSchema(outstandingUsd: string) {
  return z
    .object({
      amount: z
        .string()
        .trim()
        .regex(MONEY_RE, 'Nhập số tiền, tối đa 2 số lẻ')
        .refine(isPositive, 'Số tiền phải lớn hơn 0'),
      reference: z
        .string()
        .trim()
        .min(1, 'Nhập mã giao dịch')
        .max(REFERENCE_MAX, `Tối đa ${REFERENCE_MAX} ký tự`),
      note,
      paidDay: z
        .string()
        .min(1, 'Chọn ngày nhận tiền')
        .refine((v) => v <= reportDay(new Date()), 'Ngày nhận tiền không được ở tương lai'),
      // The excess the admin ticked; another amount needs a new tick
      acceptedExcess: z.string()
    })
    .refine(
      (v) => (paymentExcess(v.amount, outstandingUsd) ?? v.acceptedExcess) === v.acceptedExcess,
      {
        path: ['acceptedExcess'],
        message: EXCESS_UNCONFIRMED
      }
    );
}

type PaymentValues = z.infer<ReturnType<typeof paymentSchema>>;

export const paymentValues = (settlement: SettlementDto): PaymentValues => ({
  amount: centsToCover(settlement.outstandingUsd),
  reference: '',
  note: '',
  paidDay: reportDay(new Date()),
  acceptedExcess: ''
});

// Money received today is stamped now, since midday may still be ahead
export function toPaymentBody(
  value: PaymentValues,
  outstandingUsd: string,
  now: Date = new Date()
): SettlementPaymentBody {
  const excess = paymentExcess(value.amount, outstandingUsd);
  return {
    amount_usd: value.amount.trim(),
    reference: value.reference.trim(),
    note: value.note.trim() || undefined,
    paid_at:
      value.paidDay === reportDay(now) ? now.toISOString() : reportInstant(value.paidDay, MIDDAY),
    allow_overpaid: (!!excess && excess === value.acceptedExcess) || undefined
  };
}
