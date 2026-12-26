'use client';

import { ZCard, ZCardBody, ZCardHeader, ZPill } from '@/components/zentrix/primitives';
import { isSsoComplete, type TenantConnectionDto } from '../../api/connection';
import { secretHint } from '../../constants';
import { useSsoEdit } from '../../hooks/use-sso-edit';
import { FIELD_GRID_CLASS } from '../wizard/field-styles';
import { WizardSwitchRow, WizardTextField } from '../wizard/wizard-fields';
import { EditConflictNotice } from './edit-conflict-notice';
import { FormActions } from './form-actions';
import { describeServer } from './server-values';

interface SsoFormProps {
  tenantId: string;
  connection: TenantConnectionDto;
  canEdit: boolean;
}

export function SsoForm({ tenantId, connection, canEdit }: SsoFormProps) {
  const {
    form,
    opened,
    refusedMessage,
    needsSecret,
    noSecret,
    changed,
    dirty,
    busy,
    conflicted,
    loadServer,
    keepMine
  } = useSsoEdit(tenantId, connection);
  const complete = isSsoComplete(connection);

  return (
    <ZCard aria-label='Đăng nhập SSO'>
      <ZCardHeader
        title='Đăng nhập SSO'
        subtitle='Đổi sai sẽ khiến thành viên của sàn không đăng nhập được'
        action={<ZPill tone={complete ? 'up' : 'warn'}>{complete ? 'Đủ' : 'Còn thiếu'}</ZPill>}
      />
      <ZCardBody>
        <form.AppForm>
          <form.Form className='flex flex-col'>
            {conflicted && (
              <EditConflictNotice
                items={describeServer(changed, connection)}
                onLoadServer={loadServer}
                onKeepMine={keepMine}
              />
            )}
            <fieldset disabled={!canEdit || busy} className='m-0 border-0 p-0'>
              <div className={FIELD_GRID_CLASS}>
                <form.AppField name='issuer'>
                  {() => (
                    <WizardTextField
                      label='Issuer URL'
                      mono
                      placeholder='https://id.san.example'
                      hint={
                        refusedMessage ? (
                          <span role='alert' className='text-z-down-text'>
                            Không đổi được: {refusedMessage}. Sàn đã có thành viên thì phải giữ
                            Issuer URL cũ, vì tài khoản của họ gắn với địa chỉ này.
                          </span>
                        ) : (
                          'Chỉ đổi được khi sàn chưa có thành viên'
                        )
                      }
                    />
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
                      disabled={needsSecret && noSecret}
                      warnWhenEmpty={
                        needsSecret &&
                        !noSecret &&
                        'Đổi Issuer URL thì phải nhập lại Client secret của địa chỉ mới'
                      }
                      hint={
                        opened.hasSsoSecret
                          ? needsSecret
                            ? 'Client secret cũ sẽ bị thay'
                            : secretHint(true)
                          : 'Chưa có. Chỉ điền nếu sàn cấp, không xem lại được.'
                      }
                    />
                  )}
                </form.AppField>
              </div>
              {needsSecret && (
                <form.AppField name='noSecret'>
                  {() => (
                    <WizardSwitchRow
                      className='mt-4'
                      label='Sàn không cấp Client secret cho địa chỉ mới'
                    />
                  )}
                </form.AppField>
              )}
            </fieldset>
            {canEdit && (
              <FormActions dirty={dirty} busy={busy} blocked={conflicted} onReset={loadServer} />
            )}
          </form.Form>
        </form.AppForm>
      </ZCardBody>
    </ZCard>
  );
}
