'use client';

import { useStore } from '@tanstack/react-form';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZSegmented } from '@/components/zentrix/primitives';
import { BannerTone, TenantBanner } from '../shared/tenant-banner';
import { CopyField } from '../shared/copy-field';
import { FIELD_GRID_CLASS, LABEL_CLASS } from './field-styles';
import { SsoTestPanel } from './sso-test-panel';
import { StepCard } from './step-card';
import { useWizard } from './wizard-context';
import { WIZARD_STEP_META, WizardStep } from './wizard-config';
import { WizardTextField } from './wizard-fields';
import { WizardFooter } from './wizard-footer';
import { redirectUri } from './wizard-sample';
import { SsoProtocol, ssoSchema } from './wizard-schemas';

const PROTOCOL_OPTIONS = [
  { value: SsoProtocol.OIDC, label: 'OpenID Connect' },
  { value: SsoProtocol.SAML, label: 'SAML 2.0' }
];

const SECRET_HINT = 'Lưu mã hoá, không ai xem lại được';

const PROTOCOL_LABELS: Record<SsoProtocol, { issuer: string; clientId: string }> = {
  [SsoProtocol.OIDC]: { issuer: 'Issuer URL', clientId: 'Client ID' },
  [SsoProtocol.SAML]: { issuer: 'Metadata URL', clientId: 'Entity ID' }
};

export function StepSso() {
  const { draft, code, patch, complete, saveDraft, goTo } = useWizard();
  const form = useAppForm({
    defaultValues: draft.sso,
    validators: { onSubmit: ssoSchema },
    onSubmit: ({ value }) => complete({ sso: value })
  });
  const values = useStore(form.store, (s) => s.values);
  const labels = PROTOCOL_LABELS[values.protocol];

  return (
    <form.AppForm>
      <form.Form className='flex flex-col'>
        <StepCard
          title={WIZARD_STEP_META[WizardStep.SSO].title}
          description='Đại lý và trader của sàn sẽ đăng nhập Zentrix bằng chính tài khoản sàn.'
          action={
            <form.AppField name='protocol'>
              {(field) => (
                <ZSegmented
                  ariaLabel='Giao thức'
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  options={PROTOCOL_OPTIONS}
                />
              )}
            </form.AppField>
          }
        >
          <TenantBanner tone={BannerTone.INFO}>
            Gửi <b>Redirect URI</b> bên dưới cho đội kỹ thuật của sàn. Họ sẽ trả lại Issuer, Client
            ID và Client secret.
          </TenantBanner>
          <div>
            <label htmlFor='sso-redirect-uri' className={LABEL_CLASS}>
              Redirect URI <span className='text-z-muted text-[11px] font-medium'>· chỉ đọc</span>
            </label>
            <CopyField id='sso-redirect-uri' value={redirectUri(code)} label='Redirect URI' />
          </div>
          <div className={FIELD_GRID_CLASS}>
            <form.AppField name='issuerUrl'>
              {() => (
                <WizardTextField
                  label={labels.issuer}
                  mono
                  placeholder='https://id.san.example/oauth'
                />
              )}
            </form.AppField>
            <form.AppField name='clientId'>
              {() => <WizardTextField label={labels.clientId} mono />}
            </form.AppField>
            <form.AppField name='clientSecret'>
              {() => (
                <WizardTextField
                  label='Client secret'
                  mono
                  type='password'
                  autoComplete='off'
                  placeholder='Dán secret sàn gửi'
                  hint={SECRET_HINT}
                  warnWhenEmpty={`Còn thiếu · ${SECRET_HINT.toLowerCase()}`}
                />
              )}
            </form.AppField>
            <form.AppField name='customerClaim'>
              {() => (
                <WizardTextField
                  label='Trường mã khách trong token'
                  mono
                  hint='Dùng để gắn tài khoản MT với người dùng'
                />
              )}
            </form.AppField>
          </div>
          <SsoTestPanel
            issuerOk={ssoSchema.shape.issuerUrl.safeParse(values.issuerUrl).success}
            hasSecret={values.clientSecret.length > 0}
            tested={draft.ssoTested}
            onPassed={() => patch({ ssoTested: true, sso: form.state.values })}
          />
          <WizardFooter
            onBack={() => {
              patch({ sso: form.state.values });
              goTo(WizardStep.INFO);
            }}
            onSaveDraft={() => saveDraft({ sso: form.state.values })}
            hint={!draft.ssoTested && 'Mở khi chạy thử thành công'}
            nextDisabled={!draft.ssoTested}
            nextLabel={WIZARD_STEP_META[WizardStep.TRADE_DATA].nextLabel}
          />
        </StepCard>
      </form.Form>
    </form.AppForm>
  );
}
