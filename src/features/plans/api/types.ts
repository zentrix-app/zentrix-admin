import type { PlanFormValues } from '../schema';

export interface SavePlanInput {
  values: PlanFormValues;
  // Missing id creates a new draft plan
  id?: string;
}
