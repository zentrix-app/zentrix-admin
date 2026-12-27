'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton } from '@/components/zentrix/primitives';
import { useApproveWithdrawal } from '@/features/wallet/api/queries';
import { handleSettleError, type SettleProblem } from '../lib/settle-error';
import type { WithdrawalView } from '../types';
import { ApprovalContext } from './approval-context';
import { CodeConfirmInput, codeMatches } from './code-confirm-input';
import { SettleBanner, SettleDialogShell } from './settle-dialog-shell';
import { SettleProblemNotice } from './settle-problem-notice';

interface ApproveDialogProps {
  view: WithdrawalView;
  // Every loaded withdrawal, for the member's history
  rows: WithdrawalView[];
  complete: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // The withdrawal was already handled elsewhere
  onStale: () => void;
}

export function ApproveDialog({
  view,
  rows,
  complete,
  open,
  onOpenChange,
  onStale
}: ApproveDialogProps) {
  const approve = useApproveWithdrawal();
  const amountLabel = `${view.amountText} ${view.currency}`;
  // Why the backend refused, shown in the dialog until the next try
  const [problem, setProblem] = React.useState<SettleProblem | null>(null);
  const form = useAppForm({
    defaultValues: { code: '' },
    onSubmit: async () => {
      try {
        await approve.mutateAsync(view.id);
        toast.success(`Đã duyệt ${view.code}, lệnh đang được gửi đi`);
        form.reset();
        onOpenChange(false);
      } catch (err) {
        setProblem(handleSettleError(err, view.code, 'Duyệt lệnh thất bại', onStale));
      }
    }
  });

  const handleOpenChange = (next: boolean) => {
    if (approve.isPending) return;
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
      tone='up'
      icon={<Icons.zCheck className='size-4' />}
      title={`Duyệt lệnh rút ${amountLabel}?`}
      subtitle={`${view.code} · ${view.user.name} · ${view.tenant.name}`}
      actions={
        <>
          <ZButton onClick={() => handleOpenChange(false)} disabled={approve.isPending}>
            Huỷ
          </ZButton>
          <form.Subscribe selector={(s) => s.values.code}>
            {(code) => (
              <ZButton
                variant='primary'
                disabled={!codeMatches(code, view.code) || approve.isPending}
                onClick={() => form.handleSubmit()}
              >
                {approve.isPending && <Icons.spinner className='size-4 animate-spin' />}
                Duyệt và gửi đi
              </ZButton>
            )}
          </form.Subscribe>
        </>
      }
    >
      {problem && (
        <SettleProblemNotice
          problem={problem}
          title='Chưa duyệt được'
          hint='Tiền vẫn đang được giữ. Bạn vẫn có thể từ chối lệnh để hoàn tiền.'
        />
      )}
      <SettleBanner tone='up' icon={<Icons.zInfo />}>
        Lệnh này <b className='text-z-fg'>chưa từng gửi lên chain</b>. Sau khi duyệt, hệ thống sẽ
        chuyển {view.netAmountText} {view.currency} tới ví bên dưới và không thu hồi được.
      </SettleBanner>
      <div className='text-[12px]'>
        <div className='text-z-muted'>Ví nhận</div>
        <div className='font-mono break-all'>{view.address ?? 'Không có địa chỉ ví'}</div>
      </div>
      <ApprovalContext view={view} rows={rows} complete={complete} />
      <form.Field name='code'>
        {(field) => (
          <CodeConfirmInput
            id='approve-code'
            code={view.code}
            value={field.state.value}
            onChange={field.handleChange}
            onBlur={field.handleBlur}
          />
        )}
      </form.Field>
    </SettleDialogShell>
  );
}
