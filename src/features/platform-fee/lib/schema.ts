import { z } from 'zod';
import { exceeds, isPositive } from '@/features/settlements/lib/money';
import { WALLET_INVALID, WALLET_RE } from '@/features/settlements/lib/schema';
import { formatDecimal, fromMicro, toMicro, ZERO_MICRO } from '@/lib/decimal';
import { formatReportTime, reportDay, reportInstant } from '@/lib/report-day';
import type { RecordTransferBody, SetPlatformFeeBody } from '@/lib/services/platform-fee.service';
import { DEFAULT_SYMBOL, type FeeRatesDto } from '../api/types';

export const SYMBOL_MAX = 20;
export const RATE_MAX = '1000';
const NOTE_MAX = 500;
const SYMBOL_RE = /^\S+$/;
const RATE_RE = /^\d{1,4}(\.\d{1,6})?$/;
const AMOUNT_RE = /^\d{1,12}(\.\d{1,6})?$/;
const TX_HASH_RE = /^0x[0-9a-fA-F]{64}$/;
const MINUTE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const CLOCK_LENGTH = 5;

// 01.50 -> 1.5
const plainDecimal = (text: string): string => fromMicro(toMicro(text) ?? ZERO_MICRO);

export const normalSymbol = (text: string): string => text.trim().toUpperCase();

export const isRate = (text: string): boolean =>
  RATE_RE.test(text.trim()) && !exceeds(text, RATE_MAX);

// fixed is the symbol being edited; without it the admin types one, which cannot be the default
export function feeRateSchema(current: FeeRatesDto['current'], fixed?: string) {
  return z
    .object({
      symbol: z
        .string()
        .trim()
        .min(1, 'Nhập symbol')
        .max(SYMBOL_MAX, `Tối đa ${SYMBOL_MAX} ký tự`)
        .regex(SYMBOL_RE, 'Symbol không có khoảng trắng')
        .refine(
          (v) => v !== DEFAULT_SYMBOL || fixed === DEFAULT_SYMBOL,
          'Mức mặc định sửa ở dòng đầu bảng'
        ),
      rate: z
        .string()
        .trim()
        .regex(RATE_RE, 'Nhập số từ 0 đến 1000, dấu chấm thập phân, tối đa 6 số lẻ')
        .refine((v) => !exceeds(v, RATE_MAX), 'Tối đa 1000 USD/lot')
    })
    .refine(
      ({ symbol, rate }) => {
        const own = current.get(normalSymbol(symbol));
        return !own || toMicro(own.usdPerLot) !== toMicro(rate);
      },
      { path: ['rate'], message: 'Mức này đang áp dụng rồi' }
    );
}

export const toFeeBody = (value: { symbol: string; rate: string }): SetPlatformFeeBody => ({
  symbol: normalSymbol(value.symbol),
  usd_per_lot: plainDecimal(value.rate)
});

const minuteInstant = (minute: string): string => {
  const [day, time] = minute.split('T');
  return reportInstant(day, `${time}:00`);
};

// Vietnam time as a datetime-local field holds it
export const localMinute = (now: Date = new Date()): string =>
  `${reportDay(now)}T${formatReportTime(now.toISOString()).slice(-CLOCK_LENGTH)}`;

export function transferSchema(balanceUsd: string, treasury?: string) {
  return z.object({
    amount: z
      .string()
      .trim()
      .regex(AMOUNT_RE, 'Nhập số tiền, dấu chấm thập phân, tối đa 6 số lẻ')
      .refine(isPositive, 'Số tiền phải lớn hơn 0')
      .refine(
        (v) => !exceeds(v, balanceUsd),
        `Không được quá số dư ${formatDecimal(balanceUsd)} USD`
      ),
    toAddress: z
      .string()
      .trim()
      .regex(WALLET_RE, WALLET_INVALID)
      .refine(
        (v) => v.toLowerCase() !== treasury?.toLowerCase(),
        'Đây là ví treasury, hãy nhập ví riêng đã nhận tiền'
      ),
    txHash: z.string().trim().regex(TX_HASH_RE, 'Mã giao dịch gồm 0x và 64 ký tự 0-9, a-f'),
    at: z
      .string()
      .regex(MINUTE_RE, 'Chọn ngày giờ chuyển')
      .refine(
        (v) => Date.parse(minuteInstant(v)) <= Date.now(),
        'Giờ chuyển không được ở tương lai'
      ),
    note: z.string().trim().max(NOTE_MAX, `Tối đa ${NOTE_MAX} ký tự`)
  });
}

type TransferValues = z.infer<ReturnType<typeof transferSchema>>;

export const transferValues = (): TransferValues => ({
  amount: '',
  toAddress: '',
  txHash: '',
  at: localMinute(),
  note: ''
});

export const toTransferBody = (value: TransferValues): RecordTransferBody => ({
  amount: plainDecimal(value.amount),
  to_address: value.toAddress.trim(),
  tx_hash: value.txHash.trim(),
  transferred_at: minuteInstant(value.at),
  note: value.note.trim() || undefined
});
