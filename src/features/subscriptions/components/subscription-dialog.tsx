'use client';

import * as React from 'react';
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
import { ZButton, zText } from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { apiErrorMessage } from '@/lib/api-error';
import { formatAmount } from '@/lib/format-number';
import { useSaveSubscription } from '../api/queries';
import { BillingCycle, type PlanDto, type SubscriptionDto } from '../api/types';
import { BILLING_CYCLE_LABEL } from '../constants';
import {
  canTrial,
  isLive,
  subscriptionFormValues,
  subscriptionSchema,
  toSubscriptionBody
} from '../schema';

const CYCLE_OPTIONS = Object.values(BillingCycle).map((c) => ({
  value: c,
  label: BILLING_CYCLE_LABEL[c]
}));

interface SubscriptionDialogProps {
  tenant: { id: string; name: string };
  plans: PlanDto[];
  subscription?: SubscriptionDto;
  onClose: () => void;
}

// Assigns or changes one tenant's plan; mount it only while open
export function SubscriptionDialog(props: SubscriptionDialogProps) {
  const { tenant, plans, subscription, onClose } = props;
  const save = useSaveSubscription();
  const live = isLive(subscription);
  const planOptions = plans.map((p) => ({
    value: p.id,
    label: `${p.name} · $${formatAmount(p.monthlyPriceUsd)} / tháng`
  }));

  const form = useAppForm({
    defaultValues: subscriptionFormValues(subscription),
    validators: { onSubmit: subscriptionSchema },
    onSubmit: async ({ value }) => {
      try {
        await save.mutateAsync({
          tenantId: tenant.id,
          body: toSubscriptionBody(value, live ? subscription : undefined)
        });
        toast.success(`Đã lưu gói cho ${tenant.name}`);
        onClose();
      } catch (err) {
        toast.error(apiErrorMessage(err, 'Chưa lưu được gói của sàn'));
      }
    }
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void form.handleSubmit();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop max-h-[90vh] gap-5 overflow-y-auto rounded-[20px] p-6 sm:max-w-[480px] max-[520px]:p-5'>
        <DialogHeader>
          <DialogTitle className='text-[17px] font-bold'>
            {live ? 'Đổi gói' : 'Gán gói'} cho {tenant.name}
          </DialogTitle>
          <DialogDescription className='text-z-muted text-[12px]'>
            {live
              ? 'Kỳ đang chạy giữ nguyên. Giá và chu kỳ mới tính từ kỳ kế tiếp, tỷ lệ chia sẻ doanh thu mới áp dụng ngay.'
              : 'Sàn bắt đầu tính phí ngay, trừ khi bạn đặt ngày hết dùng thử.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='flex flex-col gap-4' noValidate>
          <form.AppField name='planId'>
            {(field) => (
              <div>
                <label htmlFor='sub-plan' className={zText.label}>
                  Gói
                </label>
                <ZSelect
                  id='sub-plan'
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  options={planOptions}
                />
                {field.state.meta.errors[0] && (
                  <p className='text-z-down-text mt-1.5 mb-0 text-[11px]'>
                    {field.state.meta.errors[0].message}
                  </p>
                )}
              </div>
            )}
          </form.AppField>
          <form.AppField name='cycle'>
            {(field) => (
              <div>
                <label htmlFor='sub-cycle' className={zText.label}>
                  Chu kỳ thu phí
                </label>
                <ZSelect
                  id='sub-cycle'
                  value={field.state.value}
                  onValueChange={(v) => field.handleChange(v as BillingCycle)}
                  options={CYCLE_OPTIONS}
                />
              </div>
            )}
          </form.AppField>
          <form.AppField name='customPrice'>
            {(field) => (
              <ZTextField
                id='sub-price'
                inputMode='decimal'
                label='Giá thoả thuận mỗi tháng (USD)'
                hint='Để trống nếu dùng giá niêm yết của gói'
                value={field.state.value}
                onValueChange={field.handleChange}
                errors={field.state.meta.errors}
              />
            )}
          </form.AppField>
          {canTrial(subscription) && (
            <form.AppField name='trialEndDay'>
              {(field) => (
                <ZTextField
                  id='sub-trial'
                  type='date'
                  label='Dùng thử đến hết ngày'
                  hint={
                    live
                      ? 'Để trống là kết thúc dùng thử và tính phí ngay'
                      : 'Để trống nếu không có dùng thử'
                  }
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  errors={field.state.meta.errors}
                />
              )}
            </form.AppField>
          )}
          <DialogFooter className='mt-1 gap-2'>
            <ZButton onClick={onClose}>Huỷ</ZButton>
            <ZButton type='submit' variant='primary' disabled={save.isPending}>
              {save.isPending ? 'Đang lưu…' : 'Lưu'}
            </ZButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
