'use client';

import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, ZNote, ZPill } from '@/components/zentrix/primitives';
import { Icons } from '@/components/icons';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { cn } from '@/lib/utils';
import { SAMPLE_SUFFIX } from '../../../constants';
import { formatUsd } from './plan-constants';

interface ChangePlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plans: PlanDto[];
  currentPlanId: string;
  tenantName: string;
}

const OPTION_CLASS =
  'border-z-line has-[:checked]:border-z-primary has-[:checked]:bg-z-primary-softer has-[:focus-visible]:outline-z-primary flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 has-[:focus-visible]:outline-2';

export function ChangePlanDialog({
  open,
  onOpenChange,
  plans,
  currentPlanId,
  tenantName
}: ChangePlanDialogProps) {
  const form = useAppForm({
    defaultValues: { planId: currentPlanId },
    onSubmit: ({ value, formApi }) => {
      const target = plans.find((p) => p.id === value.planId);
      if (!target || target.id === currentPlanId) {
        toast.info('Sàn đang dùng gói này');
        return;
      }
      // No billing endpoint: say plainly that nothing changed
      toast.info(`Chưa đổi gói của ${tenantName} sang ${target.name}`, {
        description: SAMPLE_SUFFIX
      });
      formApi.reset();
      onOpenChange(false);
    }
  });

  // Drop an unconfirmed selection so reopening starts from the current plan
  const handleOpenChange = (next: boolean) => {
    if (!next) form.reset();
    onOpenChange(next);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void form.handleSubmit();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop rounded-xl p-6 sm:max-w-[520px]'>
        <DialogHeader>
          <DialogTitle className='text-[16px] font-semibold'>Đổi gói cho {tenantName}</DialogTitle>
          <DialogDescription className='text-z-muted text-[13px]'>
            Gói mới áp dụng từ kỳ thanh toán kế tiếp; phần chênh lệch được tính theo ngày.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='flex flex-col gap-4' noValidate>
          <form.AppField name='planId'>
            {(field) => (
              <fieldset className='m-0 flex flex-col gap-2 border-0 p-0'>
                <legend className='sr-only'>Chọn gói</legend>
                {plans.map((plan) => (
                  <label key={plan.id} className={OPTION_CLASS}>
                    <input
                      type='radio'
                      name='plan'
                      value={plan.id}
                      checked={field.state.value === plan.id}
                      onChange={() => field.handleChange(plan.id)}
                      className='accent-z-primary mt-1'
                    />
                    <span className='min-w-0 flex-1'>
                      <span className='flex flex-wrap items-center gap-2 text-[14px] font-semibold'>
                        {plan.name}
                        {plan.id === currentPlanId && <ZPill tone='pri'>Đang dùng</ZPill>}
                      </span>
                      <span className='text-z-muted block text-[12px]'>{plan.description}</span>
                    </span>
                    <span className={cn('num text-[13px] font-semibold whitespace-nowrap')}>
                      {formatUsd(plan.monthlyPriceUsd)}
                      <span className='text-z-muted font-normal'> / tháng</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            )}
          </form.AppField>
          <ZNote>
            <Icons.zInfo size={15} className='text-z-muted mt-px shrink-0' aria-hidden='true' />
            Bản mẫu: chưa có billing backend nên thao tác này không thay đổi gói thật.
          </ZNote>
          <DialogFooter className='gap-2.5'>
            <ZButton onClick={() => handleOpenChange(false)}>Huỷ</ZButton>
            <ZButton type='submit' variant='primary'>
              Xác nhận đổi gói
            </ZButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
