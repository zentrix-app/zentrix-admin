'use client';

import { ZCard, ZCardBody, ZCardHeader, ZPill } from '@/components/zentrix/primitives';
import type { TenantConnectionDto } from '../../api/connection';
import { secretHint } from '../../constants';
import { useDataEdit } from '../../hooks/use-data-edit';
import { ConnectionSection } from '../../routes';
import { FIELD_GRID_CLASS } from '../form/field-styles';
import { TenantSwitchRow, TenantTextField } from '../form/fields';
import { EditConflictNotice } from './edit-conflict-notice';
import { FormActions } from './form-actions';
import { PartialSaveDialog } from './partial-save-dialog';
import { describeServer } from './server-values';
import { StoredStatementUrl } from './stored-statement-url';

interface DataFormProps {
  tenantId: string;
  connection: TenantConnectionDto;
  canEdit: boolean;
  // Ask before a save that leaves parts unset; those parts may be running on server config
  confirmMissing: boolean;
}

// Statement source plus the switch for the whole broker connection
export function DataForm({ tenantId, connection, canEdit, confirmMissing }: DataFormProps) {
  const {
    form,
    opened,
    values: { removeUrl, noToken },
    needsToken,
    pendingParts,
    confirmPending,
    cancelPending,
    changed,
    dirty,
    busy,
    conflicted,
    loadServer,
    keepMine
  } = useDataEdit(tenantId, connection, confirmMissing);

  return (
    <ZCard id={ConnectionSection.STATEMENT} aria-label='Sao kê hằng ngày' className='scroll-mt-20'>
      <ZCardHeader
        title='Sao kê hằng ngày'
        subtitle='Zentrix kéo sao kê từ địa chỉ này để đối chiếu và bù lệnh thiếu'
        action={
          <ZPill tone={connection.enabled ? 'up' : 'neu'}>
            {connection.enabled ? 'Kết nối đang bật' : 'Kết nối đang tắt'}
          </ZPill>
        }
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
            <fieldset disabled={!canEdit || busy} className='m-0 grid gap-4 border-0 p-0'>
              {opened.statementUrl && <StoredStatementUrl url={opened.statementUrl} />}
              <div className={FIELD_GRID_CLASS}>
                <form.AppField name='statementUrl'>
                  {() => (
                    <TenantTextField
                      label={opened.statementUrl ? 'Địa chỉ sao kê mới' : 'Địa chỉ sao kê'}
                      mono
                      placeholder='https://api.san.example/statements'
                      disabled={removeUrl}
                      hint={
                        opened.statementUrl
                          ? 'Để trống nếu không đổi. Khi đổi, nhập đủ cả phần sau dấu ?'
                          : 'Địa chỉ https truy cập được từ internet'
                      }
                    />
                  )}
                </form.AppField>
                <form.AppField name='statementToken'>
                  {() => (
                    <TenantTextField
                      label='Token truy cập sao kê'
                      mono
                      type='password'
                      autoComplete='new-password'
                      disabled={removeUrl || (needsToken && noToken)}
                      warnWhenEmpty={
                        needsToken && !noToken && 'Đổi sang máy chủ khác thì phải nhập lại token'
                      }
                      hint={
                        needsToken ? 'Token cũ sẽ bị thay' : secretHint(opened.hasStatementToken)
                      }
                    />
                  )}
                </form.AppField>
              </div>
              {needsToken && (
                <form.AppField name='noToken'>
                  {() => (
                    <TenantSwitchRow label='Chưa có token cho máy chủ mới, tạm ngừng tự kéo sao kê' />
                  )}
                </form.AppField>
              )}
              {opened.statementUrl && (
                <form.AppField name='removeUrl'>
                  {() => <TenantSwitchRow label='Xóa địa chỉ sao kê và token đang lưu' />}
                </form.AppField>
              )}
              <form.AppField name='enabled'>
                {() => <TenantSwitchRow label='Bật kết nối dữ liệu với sàn (webhook và sao kê)' />}
              </form.AppField>
            </fieldset>
            {canEdit && (
              <FormActions dirty={dirty} busy={busy} blocked={conflicted} onReset={loadServer} />
            )}
          </form.Form>
        </form.AppForm>
      </ZCardBody>
      {pendingParts && (
        <PartialSaveDialog
          parts={pendingParts}
          saved={!!connection.updatedAt}
          busy={busy}
          onConfirm={confirmPending}
          onClose={cancelPending}
        />
      )}
    </ZCard>
  );
}
