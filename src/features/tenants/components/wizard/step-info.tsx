'use client';

import { useAppForm } from '@/components/ui/tanstack-form';
import { ONBOARDING_STEP_COUNT } from '../../constants';
import { tenantDomain } from '../../utils/format';
import { BannerTone, TenantBanner } from '../shared/tenant-banner';
import { FIELD_GRID_CLASS } from './field-styles';
import { StepCard } from './step-card';
import { useWizard } from './wizard-context';
import { WIZARD_STEP_META, WizardStep } from './wizard-config';
import { WizardTextField } from './wizard-fields';
import { WizardFooter } from './wizard-footer';
import { infoSchema } from './wizard-schemas';

export function StepInfo() {
  const { draft, complete, saveDraft } = useWizard();
  const form = useAppForm({
    defaultValues: draft.info,
    validators: { onSubmit: infoSchema },
    onSubmit: ({ value }) => complete({ info: value })
  });

  return (
    <form.AppForm>
      <form.Form className='flex flex-col'>
        <StepCard
          title={WIZARD_STEP_META[WizardStep.INFO].title}
          description={`Thông tin cơ bản của sàn. Cần ${ONBOARDING_STEP_COUNT} bước để mở cho đại lý.`}
        >
          <div className={FIELD_GRID_CLASS}>
            <form.AppField name='name'>
              {() => <WizardTextField label='Tên sàn' placeholder='[Sàn đối tác C]' />}
            </form.AppField>
            <form.AppField name='code'>
              {(field) => (
                <WizardTextField
                  label='Mã sàn'
                  mono
                  placeholder='sanc'
                  hint={`Tên miền: ${tenantDomain(field.state.value || 'ma-san')}`}
                />
              )}
            </form.AppField>
            <form.AppField name='techEmail'>
              {() => (
                <WizardTextField
                  label='Email kỹ thuật của sàn'
                  type='email'
                  placeholder='tech@san.example'
                  hint='Nhận hướng dẫn kết nối SSO và webhook'
                />
              )}
            </form.AppField>
          </div>
          <TenantBanner tone={BannerTone.INFO}>
            Logo tạm dùng chữ cái đầu của tên sàn. Có thể đổi trong <b>Cài đặt sàn</b> sau khi mở.
          </TenantBanner>
          <WizardFooter
            onSaveDraft={() => saveDraft({ info: form.state.values })}
            nextLabel={WIZARD_STEP_META[WizardStep.SSO].nextLabel}
          />
        </StepCard>
      </form.Form>
    </form.AppForm>
  );
}
