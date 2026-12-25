'use client';

import { useStore } from '@tanstack/react-form';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { LoadError } from '@/components/zentrix/load-error';
import { ZButton, ZSegmented, zFieldClass, zText } from '@/components/zentrix/primitives';
import { useReplaceF0 } from '@/features/members/api/queries';
import { MemberSelect } from '@/features/members/components/member-select';
import { ReasonField, reasonValid } from '@/features/wallet/components/reason-field';
import {
  SettleBanner,
  SettleDialogShell
} from '@/features/withdrawals/components/settle-dialog-shell';
import { ChecklistItem } from '@/features/withdrawals/components/settle-fields';
import { cn } from '@/lib/utils';
import { useF0Candidates } from '../../api/f0-candidates';
import type { TenantDto, TenantF0Dto } from '../../api/types';
import { REFERRAL_CODE_MAX, REFERRAL_CODE_RE } from '../../constants';
import { replaceF0ErrorText } from '../../utils/f0-error';
import { ReplaceF0Consequences } from './replace-f0-consequences';

enum CodeChoice {
  KEEP = 'KEEP',
  NEW = 'NEW'
}

const CODE_OPTIONS = [
  { value: CodeChoice.KEEP, label: 'Dùng tiếp mã cũ' },
  { value: CodeChoice.NEW, label: 'Đặt mã mới' }
];

const NO_CANDIDATE =
  'Chưa có ai thay được. Người mới cần đăng nhập Zentrix qua sàn ít nhất một lần và chưa thuộc nhánh nào.';

interface ReplaceF0DialogProps {
  tenant: TenantDto;
  current: TenantF0Dto;
  onClose: () => void;
}

export function ReplaceF0Dialog({ tenant, current, onClose }: ReplaceF0DialogProps) {
  const candidates = useF0Candidates(tenant.id);
  const replace = useReplaceF0();
  const form = useAppForm({
    defaultValues: {
      userId: '',
      codeChoice: CodeChoice.KEEP,
      code: '',
      reason: '',
      // Person and code the admin ticked; picking others unticks the box
      confirmed: ''
    },
    onSubmit: async () => {
      if (!next) return;
      try {
        await replace.mutateAsync({
          tenantId: tenant.id,
          userId: next.userId,
          referralCode: newCode,
          reason: values.reason.trim()
        });
        toast.success(`${next.name} đã là F0 của ${tenant.name}`);
        onClose();
      } catch (err) {
        toast.error(replaceF0ErrorText(err));
      }
    }
  });
  const values = useStore(form.store, (s) => s.values);
  const next = candidates.data?.find((c) => String(c.userId) === values.userId);
  const isEmpty = candidates.data?.length === 0;
  const newCode = values.codeChoice === CodeChoice.NEW ? values.code.trim() : undefined;
  const codeValid = newCode === undefined || REFERRAL_CODE_RE.test(newCode);
  const confirmKey = next && codeValid ? `${next.userId}:${newCode ?? ''}` : '';
  const ready =
    !!confirmKey &&
    values.confirmed === confirmKey &&
    reasonValid(values.reason) &&
    !replace.isPending;

  return (
    <SettleDialogShell
      open
      onOpenChange={(open) => !open && !replace.isPending && onClose()}
      tone='down'
      icon={<Icons.shieldCheck className='size-4' />}
      title={`Thay F0 của ${tenant.name}`}
      subtitle={`F0 hiện tại: ${current.name} · ${current.referralCode}`}
      actions={
        <>
          <ZButton onClick={onClose} disabled={replace.isPending}>
            Huỷ
          </ZButton>
          <ZButton variant='primary' disabled={!ready} onClick={() => form.handleSubmit()}>
            {replace.isPending && <Icons.spinner className='size-4 animate-spin' />}
            Thay F0
          </ZButton>
        </>
      }
    >
      {candidates.error ? (
        <LoadError title='Không tải được danh sách thành viên' query={candidates} />
      ) : (
        <fieldset disabled={replace.isPending} className='m-0 grid gap-4 border-0 p-0'>
          <form.Field name='userId'>
            {(field) => (
              <div className='min-w-0'>
                <MemberSelect
                  id='replace-f0-member'
                  label='F0 mới'
                  placeholder={candidates.isPending ? 'Đang tải…' : 'Chọn thành viên'}
                  value={field.state.value}
                  onChange={field.handleChange}
                  options={(candidates.data ?? []).map((c) => ({
                    value: String(c.userId),
                    label: `${c.name} · ${c.email}`
                  }))}
                />
                {isEmpty && (
                  <p className='text-z-warn-text m-0 mt-1.5 text-[11px]'>{NO_CANDIDATE}</p>
                )}
              </div>
            )}
          </form.Field>
          <div>
            <div className={zText.label}>Mã giới thiệu của F0 mới</div>
            <form.Field name='codeChoice'>
              {(field) => (
                <ZSegmented
                  ariaLabel='Mã giới thiệu của F0 mới'
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  options={CODE_OPTIONS}
                />
              )}
            </form.Field>
            {newCode !== undefined && (
              <form.Field name='code'>
                {(field) => (
                  <>
                    <input
                      aria-label='Mã mới'
                      aria-describedby='replace-f0-code-note'
                      autoComplete='off'
                      maxLength={REFERRAL_CODE_MAX}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value.toUpperCase())}
                      placeholder='MINH888'
                      aria-invalid={newCode.length > 0 && !codeValid}
                      className={cn(zFieldClass, 'mt-2.5 font-mono')}
                    />
                    <p id='replace-f0-code-note' className='text-z-muted m-0 mt-1.5 text-[11px]'>
                      3–20 ký tự A–Z, 0–9 hoặc dấu gạch ngang
                    </p>
                  </>
                )}
              </form.Field>
            )}
          </div>
          <form.Field name='reason'>
            {(field) => (
              <ReasonField
                id='replace-f0-reason'
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              />
            )}
          </form.Field>
        </fieldset>
      )}
      <SettleBanner tone='down' icon={<Icons.zInfo />}>
        <ReplaceF0Consequences
          current={current}
          nextName={next?.name ?? 'F0 mới'}
          newCode={newCode}
        />
      </SettleBanner>
      {confirmKey && (
        <form.Field name='confirmed'>
          {(field) => (
            <ChecklistItem
              checked={field.state.value === confirmKey}
              onChange={(checked) => field.handleChange(checked ? confirmKey : '')}
            >
              Tôi hiểu {next?.name} nhận phần F0 của mọi lệnh đóng từ lúc này
            </ChecklistItem>
          )}
        </form.Field>
      )}
    </SettleDialogShell>
  );
}
