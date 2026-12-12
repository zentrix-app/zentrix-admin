'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, zText } from '@/components/zentrix/primitives';
import { useFailWithdrawal } from '@/features/wallet/api/queries';
import { TxHashLink } from '@/features/payout/components/tx-hash-link';
import { formatAmount } from '@/lib/format-number';
import { REFUND_REASON_LABEL } from '../constants';
import { RefundReason, type WithdrawalView } from '../types';
import { CodeConfirmInput, codeMatches } from './code-confirm-input';
import { ChecklistItem, ReasonSelect } from './settle-fields';
import { SettleBanner, SettleDialogShell } from './settle-dialog-shell';

interface RefundDialogProps {
  view: WithdrawalView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

export function RefundDialog({ view, open, onOpenChange }: RefundDialogProps) {
  const failWithdrawal = useFailWithdrawal();
  const amountLabel = `${formatAmount(view.amount)} ${view.currency}`;
  const form = useAppForm({
    defaultValues: DEFAULT_VALUES,
    onSubmit: async ({ value }) => {
      try {
        await failWithdrawal.mutateAsync({
          withdrawalId: view.id,
          reason: REFUND_REASON_LABEL[value.reason]
        });
        toast.success(`Đã hoàn ${amountLabel} cho ${view.user.name} (${view.code})`);
        form.reset();
        onOpenChange(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Hoàn tiền thất bại');
      }
    }
  });

  const handleOpenChange = (next: boolean) => {
    if (failWithdrawal.isPending) return;
    if (!next) form.reset();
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
                  disabled={!ready || failWithdrawal.isPending}
                  onClick={() => form.handleSubmit()}
                >
                  {failWithdrawal.isPending && <Icons.spinner className='size-4 animate-spin' />}
                  Hoàn {amountLabel}
                </ZButton>
              );
            }}
          </form.Subscribe>
        </>
      }
    >
      <SettleBanner tone='down' icon={<Icons.zInfo />}>
        Tiền trả về số dư Khả dụng của người rút. Nếu tx <TxHashLink hash={view.txHash} /> vẫn lên
        chain sau đó, người dùng nhận tiền <b className='text-z-fg'>hai lần</b> và không thu hồi tự
        động được.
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
              Nonce{' '}
              {view.chain.nonce !== undefined && (
                <span className='font-mono'>{view.chain.nonce} </span>
              )}
              của ví nóng chưa được dùng cho tx khác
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
    </SettleDialogShell>
  );
}
