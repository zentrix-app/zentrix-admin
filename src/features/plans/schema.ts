import { z } from 'zod';
import { PlanTier, UsageMetric } from '@/features/subscriptions/api/types';

const MAX_NAME_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_REVENUE_SHARE_PCT = 100;
const CENT = 0.01;
const TWO_DECIMALS = 'Tối đa 2 số lẻ';

// null keeps the metric unlimited
const limitSchema = z
  .number({ error: 'Nhập hạn mức' })
  .int('Hạn mức là số nguyên')
  .min(0, 'Hạn mức không được âm')
  .nullable();

export const planFormSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên gói').max(MAX_NAME_LENGTH, 'Tên gói quá dài'),
  description: z.string().trim().max(MAX_DESCRIPTION_LENGTH, 'Mô tả quá dài'),
  tier: z.enum(PlanTier),
  monthlyPriceUsd: z
    .number({ error: 'Nhập giá' })
    .min(0, 'Giá không được âm')
    .multipleOf(CENT, TWO_DECIMALS),
  revenueSharePct: z
    .number({ error: 'Nhập tỷ lệ' })
    .min(0, 'Tỷ lệ không được âm')
    .max(MAX_REVENUE_SHARE_PCT, 'Tối đa 100%')
    .multipleOf(CENT, TWO_DECIMALS),
  limits: z.record(z.enum(UsageMetric), limitSchema)
});

export type PlanFormValues = z.infer<typeof planFormSchema>;
