import type { PlanDto } from '@/features/subscriptions/api/types';
import type { PlanFormValues } from '../schema';

export interface SavePlanInput {
  values: PlanFormValues;
  // The plan as it was when the form opened; null creates a new one
  plan: PlanDto | null;
}
