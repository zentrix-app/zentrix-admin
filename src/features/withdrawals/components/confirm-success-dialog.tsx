'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, zFieldClass, zText } from '@/components/zentrix/primitives';
import { TxHashLink } from '@/features/payout/components/tx-hash-link';
import { explorerOf } from '@/features/settlements/lib/chain';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { useConfirmWithdrawal } from '@/features/wallet/api/queries';
import { cn } from '@/lib/utils';
import { canOverrideCheck, handleSettleError, type SettleProblem } from '../lib/settle-error';
import type { WithdrawalView } from '../types';
import { ChainOverride, OverrideKind } from './chain-override';
import { CodeConfirmInput, codeMatches } from './code-confirm-input';
import { ChecklistItem } from './settle-fields';
import { SettleBanner, SettleDialogShell } from './settle-dialog-shell';
import { SettleProblemNotice } from './settle-problem-notice';

interface ConfirmSuccessDialogProps {
  view: WithdrawalView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // The withdrawal was already handled elsewhere
  onStale: () => void;
}

const TX_HASH_RE = /^0x[0-9a-fA-F]{64}$/;
const BLOCK_RE = /^[1-9]\d*$/;

const txHashValid = (value: string) => TX_HASH_RE.test(value.trim());
const blockValid = (value: string) => BLOCK_RE.test(value.trim());

const txFieldsValid = (v: { seenOnChain: boolean; txHash: string; blockNumber: string }) =>
  v.seenOnChain && txHashValid(v.txHash) && blockValid(v.blockNumber);

export function ConfirmSuccessDialog({
  view,
  open,
  onOpenChange,
  onStale
}: ConfirmSuccessDialogProps) {
  const confirmWithdrawal = useConfirmWithdrawal();
  const { isSuperAdmin } = useCurrentAdmin();
  const amountLabel = `${view.amountText} ${view.currency}`;
  // Why the backend refused, shown in the dialog until the next try
  const [problem, setProblem] = React.useState<SettleProblem | null>(null);
  const form = useAppForm({
    defaultValues: { seenOnChain: false, code: '', txHash: view.txHash ?? '', blockNumber: '' },
    onSubmit: () => confirm(false)
  });
  const confirm = async (overrideChainCheck: boolean) => {
    const { txHash, blockNumber } = form.state.values;
    try {
      await confirmWithdrawal.mutateAsync({
        withdrawalId: view.id,
        txHash: txHash.trim(),
        blockNumber: Number(blockNumber.trim()),
        overrideChainCheck
      });
      toast.success(`Đã xác nhận ${view.code} thành công`);
      form.reset();
      setProblem(null);
      onOpenChange(false);
    } catch (err) {
      setProblem(handleSettleError(err, view.code, 'Xác nhận thất bại', onStale));
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (confirmWithdrawal.isPending) return;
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
                  !txFieldsValid(values) ||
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
      {problem && (
        <SettleProblemNotice
          problem={problem}
          title='Chưa xác nhận được'
          hint='Lệnh chưa thay đổi và tiền vẫn đang được giữ.'
          provenHint='Kiểm tra lại Tx hash. Nếu đúng, hãy đóng hộp này và chọn Hoàn tiền.'
        />
      )}
      <SettleBanner tone='up' icon={<Icons.zInfo />}>
        Lệnh chuyển sang Thành công và tiền đang giữ được tính là đã rút. Chỉ làm khi tx{' '}
        <TxHashLink hash={view.txHash} chain={explorerOf(view.chain.chainId)} /> đã thành công trên
        BscScan.
      </SettleBanner>
      <form.Field name='seenOnChain'>
        {(field) => (
          <ChecklistItem checked={field.state.value} onChange={field.handleChange}>
            Đã thấy tx <b>Success</b> trên BscScan, đúng ví và đúng số tiền
          </ChecklistItem>
        )}
      </form.Field>
      <form.Field name='txHash'>
        {(field) => (
          <div>
            <label htmlFor='confirm-tx-hash' className={zText.label}>
              Tx hash
            </label>
            <input
              id='confirm-tx-hash'
              autoComplete='off'
              spellCheck={false}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              placeholder='0x…'
              aria-invalid={field.state.value.length > 0 && !txHashValid(field.state.value)}
              className={cn(zFieldClass, 'font-mono text-[12px]')}
            />
          </div>
        )}
      </form.Field>
      <form.Field name='blockNumber'>
        {(field) => (
          <div>
            <label htmlFor='confirm-block' className={zText.label}>
              Block xác nhận
            </label>
            <input
              id='confirm-block'
              inputMode='numeric'
              autoComplete='off'
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              placeholder='38192011'
              aria-invalid={field.state.value.length > 0 && !blockValid(field.state.value)}
              className={cn(zFieldClass, 'font-mono')}
            />
          </div>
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
      {problem && canOverrideCheck(problem) && isSuperAdmin && (
        <form.Subscribe selector={(s) => s.values}>
          {(values) => (
            <ChainOverride
              problem={problem}
              kind={OverrideKind.CONFIRM}
              code={view.code}
              amountLabel={amountLabel}
              blocked={!txFieldsValid(values)}
              busy={confirmWithdrawal.isPending}
              onOverride={() => confirm(true)}
            />
          )}
        </form.Subscribe>
      )}
    </SettleDialogShell>
  );
}
