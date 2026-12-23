'use client';

import { revalidateLogic, useAppForm } from '@/components/ui/tanstack-form';
import { BannerTone, TenantBanner } from '../shared/tenant-banner';
import { FIELD_GRID_CLASS } from './field-styles';
import { StepCard } from './step-card';
import { useWizard } from './wizard-context';
import { WIZARD_STEP_META, WizardStep } from './wizard-config';
import { WizardTextField } from './wizard-fields';
import { WizardFooter } from './wizard-footer';
import { ssoCreateSchema } from './wizard-schemas';

export function StepSso() {
  const { draft, save } = useWizard();
  const form = useAppForm({
    defaultValues: draft.sso,
    // The rule spans fields, so after a failed attempt any edit rechecks all of them
    validationLogic: revalidateLogic(),
    validators: { onDynamic: ssoCreateSchema },
    onSubmit: ({ value }) => save({ sso: value }, WizardStep.REVIEW)
  });

  return (
    <form.AppForm>
      <form.Form className='flex flex-col'>
        <StepCard
          title={WIZARD_STEP_META[WizardStep.SSO].title}
          description='Đại lý và trader đăng nhập Zentrix bằng tài khoản của sàn (OpenID Connect).'
        >
          <TenantBanner tone={BannerTone.INFO}>
            Đội kỹ thuật của sàn cung cấp các giá trị này. Client secret có thể để trống nếu sàn
            không cấp. Nếu chưa có gì, để trống tất cả và điền sau ở mục <b>Kết nối</b> của sàn.
          </TenantBanner>
          <div className={FIELD_GRID_CLASS}>
            <form.AppField name='issuer'>
              {() => (
                <WizardTextField label='Issuer URL' mono placeholder='https://id.san.example' />
              )}
            </form.AppField>
            <form.AppField name='clientId'>
              {() => <WizardTextField label='Client ID' mono autoComplete='off' />}
            </form.AppField>
            <form.AppField name='clientSecret'>
              {() => (
                <WizardTextField
                  label='Client secret'
                  mono
                  type='password'
                  autoComplete='new-password'
                  hint='Chỉ điền nếu sàn cấp. Lưu mã hóa, không ai xem lại được'
                />
              )}
            </form.AppField>
          </div>
          <WizardFooter
            onBack={() => save({ sso: form.state.values }, WizardStep.INFO)}
            nextLabel={`Tiếp: ${WIZARD_STEP_META[WizardStep.REVIEW].title}`}
          />
        </StepCard>
      </form.Form>
    </form.AppForm>
  );
}
