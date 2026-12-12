'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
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
import { ZButton, zFieldClass, zText } from '@/components/zentrix/primitives';
import { useTenants } from '@/features/tenants/api/queries';
import { ALL_TENANTS } from '@/features/tenants/tenant-scope';
import { TeamRole } from '../api/types';
import { ALL_TENANTS_LABEL, ROLE_LABEL, ROLE_ORDER, SAMPLE_MESSAGES } from '../constants';
import { ZSelect } from '@/components/zentrix/z-select';

const inviteSchema = z.object({
  email: z.string().trim().min(1, 'Vui lòng nhập email').email('Email không đúng định dạng'),
  role: z.enum(TeamRole),
  tenant: z.string().min(1)
});

type InviteValues = z.infer<typeof inviteSchema>;

const DEFAULT_VALUES: InviteValues = { email: '', role: TeamRole.SUPPORT, tenant: ALL_TENANTS };
const ROLE_OPTIONS = ROLE_ORDER.filter((r) => r !== TeamRole.OWNER).map((r) => ({
  value: r,
  label: ROLE_LABEL[r]
}));

interface InviteMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InviteMemberDialog({ open, onOpenChange }: InviteMemberDialogProps) {
  const { data: tenants = [] } = useTenants();
  const tenantOptions = React.useMemo(
    () => [
      { value: ALL_TENANTS, label: ALL_TENANTS_LABEL },
      ...tenants.map((t) => ({ value: t.code, label: t.name }))
    ],
    [tenants]
  );

  const form = useAppForm({
    defaultValues: DEFAULT_VALUES,
    validators: { onSubmit: inviteSchema },
    onSubmit: ({ value, formApi }) => {
      // No team endpoint yet: be explicit that nothing was sent
      toast.info(SAMPLE_MESSAGES.invite(value.email.trim()));
      formApi.reset();
      onOpenChange(false);
    }
  });

  // Closing discards the draft so a reopen starts clean
  const handleOpenChange = (next: boolean) => {
    if (!next) form.reset();
    onOpenChange(next);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void form.handleSubmit();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop gap-5 rounded-[20px] p-6 sm:max-w-[460px] max-[520px]:p-5'>
        <DialogHeader>
          <DialogTitle className='text-[17px] font-bold'>Mời thành viên</DialogTitle>
          <DialogDescription className='text-z-muted text-[12px]'>
            Người được mời nhận email kích hoạt và phải bật 2FA trước khi vào console.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='flex flex-col gap-4' noValidate>
          <form.AppField name='email'>
            {(field) => (
              <div>
                <label htmlFor='invite-email' className={zText.label}>
                  Email công việc
                </label>
                <input
                  id='invite-email'
                  type='email'
                  autoComplete='off'
                  placeholder='ten@zentrix.io'
                  className={zFieldClass}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  aria-invalid={field.state.meta.errors.length > 0}
                />
                {field.state.meta.errors[0] && (
                  <p className='text-z-down-text mt-1.5 text-[11px]'>
                    {field.state.meta.errors[0].message}
                  </p>
                )}
              </div>
            )}
          </form.AppField>
          <div className='grid grid-cols-2 gap-3 max-[520px]:grid-cols-1'>
            <form.AppField name='role'>
              {(field) => (
                <div>
                  <label htmlFor='invite-role' className={zText.label}>
                    Vai trò
                  </label>
                  <ZSelect
                    id='invite-role'
                    value={field.state.value}
                    onValueChange={(v) => field.handleChange(v as TeamRole)}
                    options={ROLE_OPTIONS}
                  />
                </div>
              )}
            </form.AppField>
            <form.AppField name='tenant'>
              {(field) => (
                <div>
                  <label htmlFor='invite-tenant' className={zText.label}>
                    Phạm vi sàn
                  </label>
                  <ZSelect
                    id='invite-tenant'
                    value={field.state.value}
                    onValueChange={field.handleChange}
                    options={tenantOptions}
                  />
                </div>
              )}
            </form.AppField>
          </div>
          <DialogFooter className='mt-1 gap-2'>
            <ZButton onClick={() => handleOpenChange(false)}>Huỷ</ZButton>
            <ZButton type='submit' variant='primary'>
              <Icons.zSend aria-hidden='true' /> Gửi lời mời
            </ZButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
