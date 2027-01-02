'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, zText } from '@/components/zentrix/primitives';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { useFailWithdrawal } from '@/features/wallet/api/queries';
import { TxHashLink } from '@/features/payout/components/tx-hash-link';
import { explorerOf } from '@/features/settlements/lib/chain';
import { REFUND_REASON_LABEL } from '../constants';
import {
  canOverrideCheck,
  handleSettleError,
  SettleFailure,
  type SettleProblem
} from '../lib/settle-error';
import { RefundReason, type WithdrawalView } from '../types';
import { CodeConfirmInput, codeMatches } from './code-confirm-input';
import { ChainOverride, OverrideKind } from './chain-override';
import { ChecklistItem, ReasonSelect } from './settle-fields';
import { SettleBanner, SettleDialogShell } from './settle-dialog-shell';
import { SettleProblemNotice } from './settle-problem-notice';

interface RefundDialogProps {
  view: WithdrawalView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // The withdrawal was already handled elsewhere
  onStale: () => void;
}

interface RefundValues {
  txGone: boolean;
  nonceUnused: boolean;
  reason: RefundReason;
  code: string;
}

const DEFAULT_VALUES: RefundValues = {
  txGone: false,
  nonceUnused: false,
  reason: RefundReason.DROPPED,
  code: ''
};

const HELD_NOTE = 'Lệnh chưa thay đổi và tiền vẫn đang được giữ an toàn trong hệ thống.';
const ASK_SUPER_ADMIN = 'Nếu thử lại vẫn không được, hãy nhờ quản trị cấp cao xem.';

export function RefundDialog({ view, open, onOpenChange, onStale }: RefundDialogProps) {
  const failWithdrawal = useFailWithdrawal();
  const { isSuperAdmin } = useCurrentAdmin();
  const amountLabel = `${view.amountText} ${view.currency}`;
  // Why the backend refused, shown in the dialog until the next try
  const [problem, setProblem] = React.useState<SettleProblem | null>(null);
  const form = useAppForm({
    defaultValues: DEFAULT_VALUES,
    onSubmit: ({ value }) => refund(value.reason, false)
  });
  const refund = async (reason: RefundReason, overrideChainCheck: boolean) => {
    try {
      await failWithdrawal.mutateAsync({
        withdrawalId: view.id,
        reason: REFUND_REASON_LABEL[reason],
        overrideChainCheck
      });
      toast.success(`Đã hoàn ${amountLabel} cho ${view.user.name} (${view.code})`);
      form.reset();
      setProblem(null);
      onOpenChange(false);
    } catch (err) {
      setProblem(handleSettleError(err, view.code, 'Hoàn tiền thất bại', onStale));
    }
  };
  const overridable = !!problem && canOverrideCheck(problem);

  const handleOpenChange = (next: boolean) => {
    if (failWithdrawal.isPending) return;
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
      title={`Hoàn ${amountLabel} cho ${view.user.name}?`}
      subtitle={
        <>
          <span className='font-mono'>{view.code}</span>
          {[view.user.tier, view.tenant.name].filter(Boolean).map((part) => ` · ${part}`)}
        </>
      }
      actions={
        <>
          <ZButton onClick={() => handleOpenChange(false)} disabled={failWithdrawal.isPending}>
            Huỷ
          </ZButton>
          <form.Subscribe selector={(s) => s.values}>
            {(values) => {
              const ready =
                values.txGone && values.nonceUnused && codeMatches(values.code, view.code);
              return (
                <ZButton
                  className='bg-z-down text-z-bg hover:bg-z-down hover:text-z-bg border-transparent hover:opacity-90'
                  disabled={
                    !ready || problem?.failure === SettleFailure.PAID || failWithdrawal.isPending
                  }
                  onClick={() => form.handleSubmit()}
                >
                  {failWithdrawal.isPending && <Icons.spinner className='size-4 animate-spin' />}
                  {problem ? 'Kiểm tra lại và hoàn' : 'Hoàn'} {amountLabel}
                </ZButton>
              );
            }}
          </form.Subscribe>
        </>
      }
    >
      {problem && (
        <SettleProblemNotice
          problem={problem}
          title='Chưa hoàn tiền'
          hint={overridable && !isSuperAdmin ? `${HELD_NOTE} ${ASK_SUPER_ADMIN}` : HELD_NOTE}
          provenHint='Người rút đã nhận được tiền nên không hoàn nữa. Hãy đóng hộp này và chọn Xác nhận thành công.'
        />
      )}
      <SettleBanner tone='down' icon={<Icons.zInfo />}>
        Tiền trả về số dư Khả dụng của người rút. Nếu tx{' '}
        <TxHashLink hash={view.txHash} chain={explorerOf(view.chain.chainId)} /> vẫn lên chain sau
        đó, người dùng nhận tiền <b className='text-z-fg'>hai lần</b> và không thu hồi tự động được.
      </SettleBanner>
      <div>
        <div className={zText.label}>Trước khi hoàn, xác nhận</div>
        <form.Field name='txGone'>
          {(field) => (
            <ChecklistItem checked={field.state.value} onChange={field.handleChange}>
              BscScan báo <b>Fail</b> hoặc không tìm thấy tx sau 2 giờ
            </ChecklistItem>
          )}
        </form.Field>
        <form.Field name='nonceUnused'>
          {(field) => (
            <ChecklistItem checked={field.state.value} onChange={field.handleChange}>
              Nonce của ví nóng chưa được dùng cho tx khác
            </ChecklistItem>
          )}
        </form.Field>
      </div>
      <form.Field name='reason'>
        {(field) => <ReasonSelect value={field.state.value} onChange={field.handleChange} />}
      </form.Field>
      <form.Field name='code'>
        {(field) => (
          <CodeConfirmInput
            id='refund-code'
            code={view.code}
            value={field.state.value}
            onChange={field.handleChange}
            onBlur={field.handleBlur}
          />
        )}
      </form.Field>
      {overridable && isSuperAdmin && (
        <ChainOverride
          problem={problem}
          kind={OverrideKind.REFUND}
          code={view.code}
          amountLabel={amountLabel}
          busy={failWithdrawal.isPending}
          onOverride={() => refund(form.state.values.reason, true)}
        />
      )}
    </SettleDialogShell>
  );
}
