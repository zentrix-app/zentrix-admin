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
import { ZButton } from '@/components/zentrix/primitives';
import { ZTextField } from '@/components/zentrix/z-text-field';
import { useAdminAuth } from '@/hooks/use-admin-auth';
import { apiErrorMessage } from '@/lib/api-error';
import { ApiError } from '@/lib/services/base.service';
import { submitFresh } from '@/lib/form-submit';
import { teamService } from '../api/service';
import { MIN_PASSWORD_LENGTH } from '../constants';
import { changePasswordSchema } from '../schema';

const DEFAULT_VALUES = { current: '', next: '', confirm: '', totp: '' };
const TOTP_HINT = 'Mã vừa dùng để đăng nhập không dùng lại được, hãy đợi mã kế tiếp';
const WRONG_CREDENTIALS = `Mật khẩu hiện tại hoặc mã xác thực không đúng. ${TOTP_HINT}.`;

interface ChangePasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChangePasswordDialog({ open, onOpenChange }: ChangePasswordDialogProps) {
  const { logout } = useAdminAuth();
  const form = useAppForm({
    defaultValues: DEFAULT_VALUES,
    validators: { onSubmit: changePasswordSchema },
    onSubmit: async ({ value, formApi }) => {
      try {
        // Called directly so the query client never holds the passwords
        await teamService.changePassword({
          current_password: value.current,
          new_password: value.next,
          totp_code: value.totp.trim()
        });
        formApi.reset();
        onOpenChange(false);
        toast.success('Đã đổi mật khẩu, hãy đăng nhập lại bằng mật khẩu mới');
        // The backend just ended every session of this admin, this one included
        logout();
      } catch (err) {
        const reason = err instanceof ApiError ? ` (${err.message})` : '';
        toast.error(
          apiErrorMessage(err, 'Chưa đổi được mật khẩu', {
            401: WRONG_CREDENTIALS,
            429: `Sai quá nhiều lần, hãy thử lại sau ít phút${reason}`
          })
        );
      }
    }
  });

  // Closing discards what was typed
  const handleOpenChange = (next: boolean) => {
    if (!next) form.reset();
    onOpenChange(next);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void submitFresh(form);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop gap-5 rounded-[20px] p-6 sm:max-w-[420px] max-[520px]:p-5'>
        <DialogHeader>
          <DialogTitle className='text-[17px] font-bold'>Đổi mật khẩu của bạn</DialogTitle>
          <DialogDescription className='text-z-muted text-[12px]'>
            Cần mật khẩu hiện tại và mã 6 số trong ứng dụng xác thực. Đổi xong, mọi phiên đang mở sẽ
            bị đăng xuất.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='flex flex-col gap-4' noValidate>
          <form.AppField name='current'>
            {(field) => (
              <ZTextField
                id='pw-current'
                type='password'
                autoComplete='current-password'
                label='Mật khẩu hiện tại'
                value={field.state.value}
                onValueChange={field.handleChange}
                errors={field.state.meta.errors}
              />
            )}
          </form.AppField>
          <form.AppField name='next'>
            {(field) => (
              <ZTextField
                id='pw-next'
                type='password'
                autoComplete='new-password'
                label='Mật khẩu mới'
                hint={`Ít nhất ${MIN_PASSWORD_LENGTH} ký tự`}
                value={field.state.value}
                onValueChange={field.handleChange}
                errors={field.state.meta.errors}
              />
            )}
          </form.AppField>
          <form.AppField name='confirm'>
            {(field) => (
              <ZTextField
                id='pw-confirm'
                type='password'
                autoComplete='new-password'
                label='Nhập lại mật khẩu mới'
                value={field.state.value}
                onValueChange={field.handleChange}
                errors={field.state.meta.errors}
              />
            )}
          </form.AppField>
          <form.AppField name='totp'>
            {(field) => (
              <ZTextField
                id='pw-totp'
                inputMode='numeric'
                autoComplete='one-time-code'
                maxLength={6}
                label='Mã xác thực 2 lớp'
                hint={TOTP_HINT}
                value={field.state.value}
                onValueChange={field.handleChange}
                errors={field.state.meta.errors}
              />
            )}
          </form.AppField>
          <DialogFooter className='mt-1 gap-2'>
            <ZButton onClick={() => handleOpenChange(false)}>Huỷ</ZButton>
            <form.Subscribe selector={(s) => s.isSubmitting}>
              {(isSubmitting) => (
                <ZButton type='submit' variant='primary' disabled={isSubmitting}>
                  {isSubmitting ? 'Đang đổi…' : 'Đổi mật khẩu'}
                </ZButton>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
