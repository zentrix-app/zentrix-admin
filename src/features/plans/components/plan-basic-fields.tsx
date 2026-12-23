import { withForm } from '@/components/ui/tanstack-form';
import { zFieldClass } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { PlanTier } from '@/features/subscriptions/api/types';
import { planToFormValues } from '../api/service';
import { PLAN_TIER_LABEL, TIER_ORDER } from '../constants';
import { FieldError, FieldLabel, NumberInput, firstError } from './plan-form-parts';

const TIER_OPTIONS = TIER_ORDER.map((tier) => ({ value: tier, label: PLAN_TIER_LABEL[tier] }));
const PRICE_STEP = 0.01;
const SHARE_STEP = 0.01;
const GRID_2 = 'grid grid-cols-2 gap-3 max-[520px]:grid-cols-1';

export const PlanBasicFields = withForm({
  defaultValues: planToFormValues(null),
  render: function PlanBasicFieldsRender({ form }) {
    return (
      <div className='flex flex-col gap-3'>
        <div className={GRID_2}>
          <form.AppField name='name'>
            {(field) => {
              const error = firstError(field.state.meta.errors);
              return (
                <div>
                  <FieldLabel htmlFor='plan-name'>Tên gói</FieldLabel>
                  <input
                    id='plan-name'
                    autoComplete='off'
                    className={zFieldClass}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    aria-invalid={!!error}
                    aria-describedby={error ? 'plan-name-error' : undefined}
                  />
                  <FieldError id='plan-name-error' message={error} />
                </div>
              );
            }}
          </form.AppField>
          <form.AppField name='tier'>
            {(field) => (
              <div>
                <FieldLabel htmlFor='plan-tier'>Hạng</FieldLabel>
                <ZSelect
                  id='plan-tier'
                  value={field.state.value}
                  onValueChange={(v) => field.handleChange(v as PlanTier)}
                  options={TIER_OPTIONS}
                />
              </div>
            )}
          </form.AppField>
        </div>
        <form.AppField name='description'>
          {(field) => (
            <div>
              <FieldLabel htmlFor='plan-description'>Mô tả ngắn</FieldLabel>
              <input
                id='plan-description'
                autoComplete='off'
                className={zFieldClass}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </div>
          )}
        </form.AppField>
        <div className={GRID_2}>
          <form.AppField name='monthlyPriceUsd'>
            {(field) => (
              <div>
                <FieldLabel htmlFor='plan-price'>Giá / tháng (USD)</FieldLabel>
                <NumberInput
                  id='plan-price'
                  min={0}
                  step={PRICE_STEP}
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  onBlur={field.handleBlur}
                  error={firstError(field.state.meta.errors)}
                />
              </div>
            )}
          </form.AppField>
          <form.AppField name='revenueSharePct'>
            {(field) => (
              <div>
                <FieldLabel htmlFor='plan-share'>Chia sẻ doanh thu (%)</FieldLabel>
                <NumberInput
                  id='plan-share'
                  min={0}
                  max={100}
                  step={SHARE_STEP}
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  onBlur={field.handleBlur}
                  error={firstError(field.state.meta.errors)}
                />
              </div>
            )}
          </form.AppField>
        </div>
      </div>
    );
  }
});
