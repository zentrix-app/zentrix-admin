import { Checkbox } from '@/components/ui/checkbox';
import { withForm } from '@/components/ui/tanstack-form';
import type { PlanFeature } from '@/features/subscriptions/api/types';
import { PLAN_FEATURE_LABEL } from '@/features/subscriptions/constants';
import { planToFormValues } from '../api/service';
import { FEATURE_ORDER } from '../constants';
import { CHECKBOX_CLASS, SECTION_LEGEND } from './plan-form-parts';

// Keeps the catalog order regardless of click order
function toggleFeature(current: PlanFeature[], feature: PlanFeature, on: boolean): PlanFeature[] {
  const next = new Set(current);
  if (on) next.add(feature);
  else next.delete(feature);
  return FEATURE_ORDER.filter((f) => next.has(f));
}

export const PlanFeatureFields = withForm({
  defaultValues: planToFormValues(null),
  render: function PlanFeatureFieldsRender({ form }) {
    return (
      <form.AppField name='features'>
        {(field) => (
          <fieldset className='m-0 border-0 p-0'>
            <legend className={SECTION_LEGEND}>Tính năng</legend>
            <div className='grid grid-cols-2 gap-x-4 gap-y-2.5 max-[520px]:grid-cols-1'>
              {FEATURE_ORDER.map((feature) => {
                const id = `plan-feature-${feature}`;
                return (
                  <div key={feature} className='flex items-center gap-2'>
                    <Checkbox
                      id={id}
                      className={CHECKBOX_CLASS}
                      checked={field.state.value.includes(feature)}
                      onCheckedChange={(checked) =>
                        field.handleChange(
                          toggleFeature(field.state.value, feature, checked === true)
                        )
                      }
                    />
                    <label htmlFor={id} className='text-[13px]'>
                      {PLAN_FEATURE_LABEL[feature]}
                    </label>
                  </div>
                );
              })}
            </div>
          </fieldset>
        )}
      </form.AppField>
    );
  }
});
