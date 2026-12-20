import { z } from 'zod';
import { PlanFeature, PlanTier, UsageMetric } from '@/features/subscriptions/api/types';

const MAX_REVENUE_SHARE_PCT = 100;

// null keeps the metric unlimited
const limitSchema = z
  .number({ error: 'Nhập hạn mức' })
  .int('Hạn mức là số nguyên')
  .positive('Hạn mức phải lớn hơn 0')
  .nullable();

export const planFormSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên gói'),
  description: z.string().trim(),
  tier: z.enum(PlanTier),
  monthlyPriceUsd: z.number({ error: 'Nhập giá' }).min(0, 'Giá không được âm'),
  revenueSharePct: z
    .number({ error: 'Nhập tỷ lệ' })
    .min(0, 'Tỷ lệ không được âm')
    .max(MAX_REVENUE_SHARE_PCT, 'Tối đa 100%'),
  limits: z.record(z.enum(UsageMetric), limitSchema),
  features: z.array(z.enum(PlanFeature))
});

export type PlanFormValues = z.infer<typeof planFormSchema>;
