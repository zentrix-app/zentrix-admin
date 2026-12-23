import { z } from 'zod';
import { reportDay, reportInstant } from '@/lib/report-day';
import type { SubscriptionBody } from '@/lib/services/platform.types';
import { BillingCycle, SubscriptionStatus, type SubscriptionDto } from './api/types';

const MONEY_RE = /^\d{1,10}(\.\d{1,2})?$/;
const END_OF_DAY = '23:59:59';

export const subscriptionSchema = z.object({
  planId: z.string().min(1, 'Vui lòng chọn gói'),
  cycle: z.enum(BillingCycle),
  // Empty means list price
  customPrice: z
    .string()
    .trim()
    .refine((v) => !v || MONEY_RE.test(v), 'Nhập số tiền, ví dụ 1290 hoặc 1290.50'),
  // Empty means no trial
  trialEndDay: z
    .string()
    .refine((v) => !v || v >= reportDay(new Date()), 'Ngày hết dùng thử phải từ hôm nay trở đi')
});

export type SubscriptionFormValues = z.infer<typeof subscriptionSchema>;

const PAID = new Set([SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE]);

export const isLive = (sub?: SubscriptionDto): sub is SubscriptionDto =>
  !!sub && sub.status !== SubscriptionStatus.CANCELED;

// The backend only accepts a trial while no paid plan is running
export const canTrial = (sub?: SubscriptionDto): boolean => !sub || !PAID.has(sub.status);

export function subscriptionFormValues(sub?: SubscriptionDto): SubscriptionFormValues {
  const live = isLive(sub) ? sub : undefined;
  const trialing = live?.status === SubscriptionStatus.TRIALING;
  return {
    planId: live?.planId ?? '',
    cycle: live?.cycle ?? BillingCycle.MONTHLY,
    customPrice: live?.customPriceUsd === undefined ? '' : String(live.customPriceUsd),
    trialEndDay: trialing && live.trialEndsAt ? reportDay(live.trialEndsAt) : ''
  };
}

export function toSubscriptionBody(
  value: SubscriptionFormValues,
  sub?: SubscriptionDto
): SubscriptionBody {
  const price = value.customPrice.trim();
  // An untouched day keeps the exact stored instant, so saving again changes nothing
  const kept = sub?.trialEndsAt && reportDay(sub.trialEndsAt) === value.trialEndDay;
  return {
    plan_id: value.planId,
    cycle: value.cycle,
    ...(price && { custom_price_usd: price }),
    ...(value.trialEndDay && {
      trial_ends_at: kept ? sub.trialEndsAt : reportInstant(value.trialEndDay, END_OF_DAY)
    })
  };
}
