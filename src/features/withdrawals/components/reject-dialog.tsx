'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton } from '@/components/zentrix/primitives';
import { useRejectWithdrawal } from '@/features/wallet/api/queries';
import { ReasonField, reasonValid } from '@/features/wallet/components/reason-field';
import { handleSettleError, type SettleProblem } from '../lib/settle-error';
import type { WithdrawalView } from '../types';
import { SettleBanner, SettleDialogShell } from './settle-dialog-shell';
import { SettleProblemNotice } from './settle-problem-notice';

interface RejectDialogProps {
  view: WithdrawalView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // The withdrawal was already handled elsewhere
  onStale: () => void;
}

export function RejectDialog({ view, open, onOpenChange, onStale }: RejectDialogProps) {
  const reject = useRejectWithdrawal();
  const amountLabel = `${view.amountText} ${view.currency}`;
  // Why the backend refused, shown in the dialog until the next try
  const [problem, setProblem] = React.useState<SettleProblem | null>(null);
  const form = useAppForm({
    defaultValues: { reason: '' },
    onSubmit: async ({ value }) => {
      try {
        await reject.mutateAsync({ withdrawalId: view.id, reason: value.reason.trim() });
        toast.success(`Đã từ chối ${view.code}, hoàn ${amountLabel} cho ${view.user.name}`);
        form.reset();
        onOpenChange(false);
      } catch (err) {
        setProblem(handleSettleError(err, view.code, 'Từ chối lệnh thất bại', onStale));
      }
    }
  });

  const handleOpenChange = (next: boolean) => {
    if (reject.isPending) return;
    if (!next) {
      form.reset();
      setProblem(null);
    }
    onOpenChange(next);
  };

  return (
    <SettleDialogShell
      open={open}
      onOpenChange={handleOpenChange}
      tone='down'
      icon={<Icons.zUndo className='size-4' />}
      title={`Từ chối lệnh rút ${amountLabel}?`}
      subtitle={`${view.code} · ${view.user.name} · ${view.tenant.name}`}
      actions={
        <>
          <ZButton onClick={() => handleOpenChange(false)} disabled={reject.isPending}>
            Huỷ
          </ZButton>
          <form.Subscribe selector={(s) => s.values.reason}>
            {(reason) => (
              <ZButton
                className='bg-z-down text-z-bg hover:bg-z-down hover:text-z-bg border-transparent hover:opacity-90'
                disabled={!reasonValid(reason) || reject.isPending}
                onClick={() => form.handleSubmit()}
              >
                {reject.isPending && <Icons.spinner className='size-4 animate-spin' />}
                Từ chối và hoàn tiền
              </ZButton>
            )}
          </form.Subscribe>
        </>
      }
    >
      {problem && (
        <SettleProblemNotice
          problem={problem}
          title='Chưa từ chối được'
          hint='Lệnh chưa thay đổi và tiền vẫn đang được giữ.'
        />
      )}
      <SettleBanner tone='down' icon={<Icons.zInfo />}>
        Lệnh này <b className='text-z-fg'>chưa từng gửi lên chain</b> nên không có rủi ro trả hai
        lần. Toàn bộ {amountLabel} trở về số dư Khả dụng của người rút.
      </SettleBanner>
      <form.Field name='reason'>
        {(field) => (
          <ReasonField
            id='reject-reason'
            value={field.state.value}
            onChange={field.handleChange}
            onBlur={field.handleBlur}
            placeholder='Ví dụ: ví nhận không khớp với hồ sơ'
          />
        )}
      </form.Field>
    </SettleDialogShell>
  );
}
