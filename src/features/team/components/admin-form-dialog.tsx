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
import { submitFresh } from '@/lib/form-submit';
import { useCreateAdmin, useUpdateAdmin } from '../api/queries';
import { AdminRole, type AdminCredentials, type TeamMemberDto } from '../api/types';
import { ROLE_HINT, ROLE_LABEL, ROLE_ORDER } from '../constants';
import { useCurrentAdmin } from '../hooks/use-current-admin';
import {
  accessBody,
  adminFormValues,
  changedAccess,
  createAdminSchema,
  editAdminSchema
} from '../schema';
import { TenantScopeField } from './tenant-scope-field';

const ROLE_OPTIONS = ROLE_ORDER.map((r) => ({ value: r, label: ROLE_LABEL[r] }));

interface AdminFormDialogProps {
  open: boolean;
  // null creates a new account
  member: TeamMemberDto | null;
  onOpenChange: (open: boolean) => void;
  onCreated: (credentials: AdminCredentials) => void;
}

export function AdminFormDialog({ open, member, onOpenChange, onCreated }: AdminFormDialogProps) {
  const { admin } = useCurrentAdmin();
  const createAdmin = useCreateAdmin();
  const update = useUpdateAdmin();
  const isSelf = !!member && member.id === admin?.id;

  const form = useAppForm({
    defaultValues: adminFormValues(member),
    validators: { onSubmit: member ? editAdminSchema : createAdminSchema },
    onSubmit: async ({ value }) => {
      try {
        if (member) {
          // Own role and scope have no fields here, so they never differ
          const body = changedAccess(adminFormValues(member), value);
          if (Object.keys(body).length) await update.mutateAsync({ id: member.id, body });
          toast.success(`Đã lưu ${member.email}`);
        } else {
          onCreated(await createAdmin({ email: value.email.trim(), ...accessBody(value) }));
        }
        onOpenChange(false);
      } catch (err) {
        toast.error(
          apiErrorMessage(err, member ? 'Chưa lưu được' : 'Chưa tạo được tài khoản', {
            ...(!member && { 409: 'Email này đã có tài khoản' })
          })
        );
      }
    }
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void submitFresh(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop max-h-[90vh] gap-5 overflow-y-auto rounded-[20px] p-6 sm:max-w-[480px] max-[520px]:p-5'>
        <DialogHeader>
          <DialogTitle className='text-[17px] font-bold'>
            {member ? 'Sửa tài khoản' : 'Thêm tài khoản quản trị'}
          </DialogTitle>
          <DialogDescription className='text-z-muted text-[12px]'>
            {member
              ? member.email
              : 'Hệ thống tạo mật khẩu tạm và mã xác thực 2 lớp. Bạn tự gửi cho người dùng, hệ thống không gửi email.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='flex flex-col gap-4' noValidate>
          {!member && (
            <form.AppField name='email'>
              {(field) => (
                <ZTextField
                  id='admin-email'
                  type='email'
                  label='Email công việc'
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  onBlur={field.handleBlur}
                  errors={field.state.meta.errors}
                />
              )}
            </form.AppField>
          )}
          <form.AppField name='name'>
            {(field) => (
              <ZTextField
                id='admin-name'
                label='Tên hiển thị'
                value={field.state.value}
                onValueChange={field.handleChange}
                onBlur={field.handleBlur}
                errors={field.state.meta.errors}
              />
            )}
          </form.AppField>
          {isSelf ? (
            <p className='text-z-muted m-0 text-[12px]'>
              Bạn không tự đổi được vai trò hay phạm vi của mình.
            </p>
          ) : (
            <>
              <form.AppField name='role'>
                {(field) => (
                  <div>
                    <label htmlFor='admin-role' className={zText.label}>
                      Vai trò
                    </label>
                    <ZSelect
                      id='admin-role'
                      value={field.state.value}
                      onValueChange={(v) => field.handleChange(v as AdminRole)}
                      options={ROLE_OPTIONS}
                    />
                    <p className='text-z-muted mt-1.5 mb-0 text-[11px]'>
                      {ROLE_HINT[field.state.value]}
                    </p>
                  </div>
                )}
              </form.AppField>
              <form.Subscribe
                selector={(s) => ({
                  values: s.values,
                  issue: s.fieldMeta.tenantIds?.errors?.[0] as { message?: string } | undefined
                })}
              >
                {({ values, issue }) =>
                  values.role !== AdminRole.SUPER_ADMIN && (
                    <TenantScopeField
                      allowAll={values.role === AdminRole.OPERATOR}
                      allTenants={values.allTenants}
                      tenantIds={values.tenantIds}
                      error={issue?.message}
                      onAllChange={(all) => form.setFieldValue('allTenants', all)}
                      onIdsChange={(ids) => form.setFieldValue('tenantIds', ids)}
                    />
                  )
                }
              </form.Subscribe>
            </>
          )}
          <DialogFooter className='mt-1 gap-2'>
            <ZButton onClick={() => onOpenChange(false)}>Huỷ</ZButton>
            <form.Subscribe selector={(s) => s.isSubmitting}>
              {(isSubmitting) => (
                <ZButton type='submit' variant='primary' disabled={isSubmitting}>
                  {isSubmitting ? 'Đang lưu…' : member ? 'Lưu' : 'Tạo tài khoản'}
                </ZButton>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
