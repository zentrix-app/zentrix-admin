'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton } from '@/components/zentrix/primitives';
import { TxHashLink } from '@/features/payout/components/tx-hash-link';
import { useConfirmWithdrawal } from '@/features/wallet/api/queries';
import { formatAmount } from '@/lib/format-number';
import type { WithdrawalView } from '../types';
import { CodeConfirmInput, codeMatches } from './code-confirm-input';
import { ChecklistItem } from './settle-fields';
import { SettleBanner, SettleDialogShell } from './settle-dialog-shell';

interface ConfirmSuccessDialogProps {
  view: WithdrawalView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DEFAULT_VALUES = { seenOnChain: false, code: '' };

export function ConfirmSuccessDialog({ view, open, onOpenChange }: ConfirmSuccessDialogProps) {
  const confirmWithdrawal = useConfirmWithdrawal();
  const amountLabel = `${formatAmount(view.amount)} ${view.currency}`;
  const form = useAppForm({
    defaultValues: DEFAULT_VALUES,
    onSubmit: async () => {
      try {
        await confirmWithdrawal.mutateAsync(view.id);
        toast.success(`Đã xác nhận ${view.code} thành công`);
        form.reset();
        onOpenChange(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Xác nhận thất bại');
      }
    }
  });

  const handleOpenChange = (next: boolean) => {
    if (confirmWithdrawal.isPending) return;
    if (!next) form.reset();
    onOpenChange(next);
  };

  return (
    <SettleDialogShell
      open={open}
      onOpenChange={handleOpenChange}
      tone='up'
      icon={<Icons.zCheck className='size-4' />}
      title={`Xác nhận ${view.code} đã thành công?`}
      subtitle={`${amountLabel} · ${view.user.name} · ${view.tenant.name}`}
      actions={
        <>
          <ZButton onClick={() => handleOpenChange(false)} disabled={confirmWithdrawal.isPending}>
            Huỷ
          </ZButton>
          <form.Subscribe selector={(s) => s.values}>
            {(values) => (
              <ZButton
                variant='primary'
                disabled={
                  !values.seenOnChain ||
                  !codeMatches(values.code, view.code) ||
                  confirmWithdrawal.isPending
                }
                onClick={() => form.handleSubmit()}
              >
                {confirmWithdrawal.isPending && <Icons.spinner className='size-4 animate-spin' />}
                Xác nhận thành công
              </ZButton>
            )}
          </form.Subscribe>
        </>
      }
    >
      <SettleBanner tone='up' icon={<Icons.zInfo />}>
        Lệnh chuyển sang Thành công và tiền đang giữ được tính là đã rút. Chỉ làm khi tx{' '}
        <TxHashLink hash={view.txHash} /> đã thành công trên BscScan.
      </SettleBanner>
      <form.Field name='seenOnChain'>
        {(field) => (
          <ChecklistItem checked={field.state.value} onChange={field.handleChange}>
            Đã thấy tx <b>Success</b> trên BscScan, đúng ví và đúng số tiền
          </ChecklistItem>
        )}
      </form.Field>
      <form.Field name='code'>
        {(field) => (
          <CodeConfirmInput
            id='confirm-code'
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
