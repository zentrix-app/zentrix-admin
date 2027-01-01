'use client';

import { ZCard, ZCardBody, ZCardHeader, ZPill } from '@/components/zentrix/primitives';
import { apiErrorMessage } from '@/lib/api-error';
import { useCheckSso } from '../../api/admin-queries';
import { isSsoComplete, type TenantConnectionDto } from '../../api/connection';
import { secretHint } from '../../constants';
import { useSsoEdit } from '../../hooks/use-sso-edit';
import { ConnectionSection } from '../../routes';
import { FIELD_GRID_CLASS } from '../form/field-styles';
import { TenantSwitchRow, TenantTextField } from '../form/fields';
import { EditConflictNotice } from './edit-conflict-notice';
import { FormActions } from './form-actions';
import { describeServer } from './server-values';
import { SsoCheck } from './sso-check';

interface SsoFormProps {
  tenantId: string;
  connection: TenantConnectionDto;
  canEdit: boolean;
}

export function SsoForm({ tenantId, connection, canEdit }: SsoFormProps) {
  const check = useCheckSso(tenantId);
  const {
    form,
    opened,
    issuerRefused,
    needsSecret,
    noSecret,
    changed,
    dirty,
    busy,
    conflicted,
    loadServer,
    keepMine
  } = useSsoEdit(tenantId, connection, (saved) => {
    if (isSsoComplete(saved)) check.mutate();
  });
  const complete = isSsoComplete(connection);

  return (
    <ZCard id={ConnectionSection.SSO} aria-label='Đăng nhập SSO' className='scroll-mt-20'>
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
                    <TenantTextField
                      label='Issuer URL'
                      mono
                      placeholder='https://id.san.example'
                      hint={
                        issuerRefused ? (
                          <span role='alert' className='text-z-down-text'>
                            Không đổi được. Sàn đã có thành viên nên phải giữ Issuer URL cũ, vì tài
                            khoản của họ gắn với địa chỉ này.
                          </span>
                        ) : (
                          'Chỉ đổi được khi sàn chưa có thành viên'
                        )
                      }
                    />
                  )}
                </form.AppField>
                <form.AppField name='clientId'>
                  {() => <TenantTextField label='Client ID' mono autoComplete='off' />}
                </form.AppField>
                <form.AppField name='clientSecret'>
                  {() => (
                    <TenantTextField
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
                    <TenantSwitchRow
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
        {canEdit && (
          <SsoCheck
            result={check.data}
            error={check.error ? apiErrorMessage(check.error, 'Không thử được kết nối') : undefined}
            ready={complete}
            dirty={dirty}
            busy={check.isPending || busy}
            onCheck={() => check.mutate()}
          />
        )}
      </ZCardBody>
    </ZCard>
  );
}
