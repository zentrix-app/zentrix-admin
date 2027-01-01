import { Checkbox } from '@/components/ui/checkbox';
import { withForm } from '@/components/ui/tanstack-form';
import { USAGE_METRIC_LABEL } from '@/features/subscriptions/constants';
import { planToFormValues } from '../api/service';
import { LIMITS_NOTE, METRIC_ORDER, UNLIMITED_LABEL } from '../constants';
import { CHECKBOX_CLASS, NumberInput, SECTION_LEGEND, firstError } from './plan-form-parts';

const LIMIT_STEP = 1;

export const PlanLimitFields = withForm({
  defaultValues: planToFormValues(null),
  render: function PlanLimitFieldsRender({ form }) {
    return (
      <fieldset className='m-0 border-0 p-0'>
        <legend className={SECTION_LEGEND}>Hạn mức mỗi tháng</legend>
        <p className='text-z-muted m-0 mb-2.5 text-[12px]'>{LIMITS_NOTE}</p>
        <div className='flex flex-col gap-2.5'>
          {METRIC_ORDER.map((metric) => (
            <form.AppField key={metric} name={`limits.${metric}`}>
              {(field) => {
                const inputId = `plan-limit-${metric}`;
                const unlimitedId = `${inputId}-unlimited`;
                const unlimited = field.state.value === null;
                return (
                  <div className='grid grid-cols-[minmax(0,1fr)_minmax(0,160px)_auto] items-start gap-3 max-[520px]:grid-cols-[minmax(0,1fr)_auto]'>
                    <label htmlFor={inputId} className='pt-2 text-[13px] pointer-coarse:pt-3'>
                      {USAGE_METRIC_LABEL[metric]}
                    </label>
                    <div className='max-[520px]:order-last max-[520px]:col-span-2'>
                      <NumberInput
                        id={inputId}
                        min={0}
                        step={LIMIT_STEP}
                        value={field.state.value}
                        disabled={unlimited}
                        placeholder={unlimited ? UNLIMITED_LABEL : undefined}
                        onValueChange={field.handleChange}
                        onBlur={field.handleBlur}
                        error={firstError(field.state.meta.errors)}
                      />
                    </div>
                    <label
                      htmlFor={unlimitedId}
                      className='flex items-center gap-2 pt-2 pointer-coarse:min-h-11 pointer-coarse:pt-0'
                    >
                      <Checkbox
                        id={unlimitedId}
                        className={CHECKBOX_CLASS}
                        checked={unlimited}
                        onCheckedChange={(checked) => field.handleChange(checked ? null : NaN)}
                      />
                      <span className='text-z-text2 text-[12px]'>{UNLIMITED_LABEL}</span>
                    </label>
                  </div>
                );
              }}
            </form.AppField>
          ))}
        </div>
      </fieldset>
    );
  }
});
