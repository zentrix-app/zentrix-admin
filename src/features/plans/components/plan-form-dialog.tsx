'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, ZNote } from '@/components/zentrix/primitives';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { useSavePlan } from '../api/queries';
import { planToFormValues } from '../api/service';
import { SAMPLE_NOTE } from '../constants';
import { planFormSchema } from '../schema';
import { PlanBasicFields } from './plan-basic-fields';
import { PlanFeatureFields } from './plan-feature-fields';
import { PlanLimitFields } from './plan-limit-fields';

interface PlanFormDialogProps {
  open: boolean;
  // null creates a new plan
  plan: PlanDto | null;
  onOpenChange: (open: boolean) => void;
}

export function PlanFormDialog({ open, plan, onOpenChange }: PlanFormDialogProps) {
  const savePlan = useSavePlan();
  const form = useAppForm({
    defaultValues: planToFormValues(plan),
    validators: { onSubmit: planFormSchema },
    onSubmit: async ({ value }) => {
      const values = planFormSchema.parse(value);
      await savePlan.mutateAsync({ values, id: plan?.id });
      toast.info(`Bản mẫu: gói ${values.name} chưa lưu`, { description: SAMPLE_NOTE });
      onOpenChange(false);
    }
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void form.handleSubmit();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop max-h-[90vh] overflow-y-auto rounded-[20px] p-6 sm:max-w-[600px] max-[520px]:p-4'>
        <DialogHeader>
          <DialogTitle className='text-[18px] font-bold'>
            {plan ? `Sửa gói ${plan.name}` : 'Tạo gói'}
          </DialogTitle>
          <DialogDescription className='text-z-muted text-[13px]'>
            Giá, chia sẻ doanh thu, hạn mức và tính năng áp dụng cho các sàn thuộc gói.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='flex flex-col gap-5' noValidate>
          <PlanBasicFields form={form} />
          <PlanLimitFields form={form} />
          <PlanFeatureFields form={form} />
          <ZNote>
            <Icons.info className='text-z-muted mt-px size-4 shrink-0' aria-hidden='true' />
            <span className='text-z-text2'>{SAMPLE_NOTE}</span>
          </ZNote>
          <DialogFooter className='gap-2.5'>
            <ZButton onClick={() => onOpenChange(false)}>Huỷ</ZButton>
            <form.Subscribe selector={(s) => s.isSubmitting}>
              {(isSubmitting) => (
                <ZButton type='submit' variant='primary' disabled={isSubmitting}>
                  <Icons.check className='size-4' aria-hidden='true' /> Lưu bản mẫu
                </ZButton>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
