'use client';

import { useAppForm } from '@/components/ui/tanstack-form';
import { TenantBanner } from '../shared/tenant-banner';
import { LABEL_CLASS } from './field-styles';
import { PartnerOptions } from './partner-options';
import { StepCard } from './step-card';
import { useWizard } from './wizard-context';
import { WIZARD_STEP_META, WizardStep } from './wizard-config';
import { WizardSwitchRow, WizardTextField } from './wizard-fields';
import { WizardFooter } from './wizard-footer';
import { REPORTED_PARTNERS } from './wizard-sample';
import { f0Schema } from './wizard-schemas';

export function StepF0() {
  const { draft, patch, complete, saveDraft, goTo } = useWizard();
  const form = useAppForm({
    defaultValues: draft.f0,
    validators: { onSubmit: f0Schema },
    onSubmit: ({ value }) =>
      complete({ f0: value, open: { ...draft.open, inviteF0: value.sendInvite } })
  });

  return (
    <form.AppForm>
      <form.Form className='flex flex-col'>
        <StepCard
          title={WIZARD_STEP_META[WizardStep.F0].title}
          description='Chọn người sẽ đứng đầu cây đại lý trên sàn này.'
        >
          <TenantBanner>
            Mỗi sàn có đúng một tổng đại lý F0. Khi cây đã có F1 thì{' '}
            <b className='text-z-fg'>không đổi F0 được</b>.
          </TenantBanner>
          <form.AppField name='partnerId'>
            {(field) => (
              <div>
                <span className={LABEL_CLASS}>Đối tác do sàn báo</span>
                <PartnerOptions
                  name={field.name}
                  partners={REPORTED_PARTNERS}
                  value={field.state.value}
                  onChange={field.handleChange}
                  onBlur={field.handleBlur}
                />
              </div>
            )}
          </form.AppField>
          <div className='grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4'>
            <form.AppField name='referralCode'>
              {() => (
                <WizardTextField
                  label='Mã giới thiệu cho F0'
                  mono
                  placeholder='MAI888'
                  hint='F1 dùng mã này để vào cây'
                />
              )}
            </form.AppField>
            <div>
              <span className={LABEL_CLASS}>Mời F0</span>
              <form.AppField name='sendInvite'>
                {() => <WizardSwitchRow label='Gửi email mời khi mở sàn' className='h-11' />}
              </form.AppField>
            </div>
          </div>
          <WizardFooter
            onBack={() => {
              patch({ f0: form.state.values });
              goTo(WizardStep.TRADE_DATA);
            }}
            onSaveDraft={() => saveDraft({ f0: form.state.values })}
            nextLabel={WIZARD_STEP_META[WizardStep.OPEN].nextLabel}
          />
        </StepCard>
      </form.Form>
    </form.AppForm>
  );
}
