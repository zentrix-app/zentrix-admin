'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { ZButton } from '@/components/zentrix/primitives';
import { PayoutStatusBadge } from '@/features/payout/components/payout-status-badge';
import { PayoutStatus } from '@/features/payout/api/types';
import { useConfirmWithdrawal, useFailWithdrawal } from '../api/queries';
import { WithdrawalRecordDto } from '../api/types';

const ADDRESS_HEAD = 8;
const ADDRESS_TAIL = 6;
const ID_PREVIEW_LENGTH = 8;
const DEFAULT_REJECT_REASON = 'Admin rejected';

enum PendingAction {
  APPROVE = 'APPROVE',
  REJECT = 'REJECT'
}

function shortAddress(address?: string): string {
  if (!address) return 'N/A';
  return `${address.slice(0, ADDRESS_HEAD)}...${address.slice(-ADDRESS_TAIL)}`;
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function PendingWithdrawalRow({ item }: { item: WithdrawalRecordDto }) {
  const [action, setAction] = React.useState<PendingAction | null>(null);
  const [reason, setReason] = React.useState(DEFAULT_REJECT_REASON);
  const confirmMutation = useConfirmWithdrawal();
  const failMutation = useFailWithdrawal();
  const isBusy = confirmMutation.isPending || failMutation.isPending;

  const closeDialog = () => setAction(null);

  const handleApprove = async () => {
    try {
      await confirmMutation.mutateAsync(item.id);
      toast.success(`Đã phê duyệt và kích hoạt giải ngân lệnh ${item.id}!`);
    } catch (err) {
      toast.error(errorMessage(err, 'Không thể phê duyệt lệnh rút'));
    } finally {
      closeDialog();
    }
  };

  const handleReject = async () => {
    try {
      await failMutation.mutateAsync({
        withdrawalId: item.id,
        reason: reason.trim() || DEFAULT_REJECT_REASON
      });
      toast.success(`Đã từ chối lệnh ${item.id} và hoàn số dư cho đại lý!`);
    } catch (err) {
      toast.error(errorMessage(err, 'Không thể từ chối lệnh rút'));
    } finally {
      closeDialog();
    }
  };

  const amountLabel = `${item.netAmount.toLocaleString()} ${item.currency}`;
  const isApprove = action === PendingAction.APPROVE;

  return (
    <div className='p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-z-hover transition-colors'>
      <div className='space-y-1.5'>
        <div className='flex items-center gap-2'>
          <span className='font-mono text-xs font-bold text-z-fg'>
            #{item.id.slice(0, ID_PREVIEW_LENGTH)}
          </span>
          <PayoutStatusBadge status={item.status as unknown as PayoutStatus} />
        </div>
        <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-z-muted'>
          <span>
            Đại lý: <strong className='text-z-fg'>{item.userId}</strong>
          </span>
          <span>
            Địa chỉ: <span className='font-mono text-z-fg'>{shortAddress(item.payoutAddress)}</span>
          </span>
          <span>Thời gian: {new Date(item.createdAt).toLocaleTimeString()}</span>
        </div>
      </div>

      <div className='flex items-center justify-between sm:justify-end gap-4'>
        <div className='text-right'>
          <p className='text-base font-bold font-mono text-z-primary'>+{amountLabel}</p>
          <p className='text-[10px] text-z-muted'>
            Phí: {item.fee} {item.currency}
          </p>
        </div>
        <div className='flex items-center gap-1.5'>
          <ZButton
            variant='primary'
            size='sm'
            onClick={() => setAction(PendingAction.APPROVE)}
            disabled={isBusy}
            className='gap-1.5'
          >
            {confirmMutation.isPending ? (
              <Icons.spinner className='size-3.5 animate-spin' />
            ) : (
              <Icons.check className='size-3.5' />
            )}
            <span>Duyệt</span>
          </ZButton>
          <ZButton
            variant='soft'
            size='sm'
            onClick={() => setAction(PendingAction.REJECT)}
            disabled={isBusy}
            className='gap-1 text-z-down hover:text-z-down'
          >
            <Icons.x className='size-3.5' />
            <span>Từ chối</span>
          </ZButton>
        </div>
      </div>

      <AlertDialog
        open={action !== null}
        onOpenChange={(open) => !open && !isBusy && closeDialog()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isApprove ? 'Xác nhận phê duyệt giải ngân?' : 'Xác nhận từ chối lệnh rút?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isApprove
                ? `Hệ thống sẽ chuyển ${amountLabel} on-chain tới ${shortAddress(item.payoutAddress)}. Thao tác này không thể hoàn tác.`
                : `Lệnh ${amountLabel} sẽ bị hủy và số dư được hoàn lại cho đại lý.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {!isApprove && (
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder='Lý do từ chối'
              rows={3}
            />
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBusy}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              disabled={isBusy}
              onClick={(e) => {
                e.preventDefault();
                void (isApprove ? handleApprove() : handleReject());
              }}
            >
              {isApprove ? 'Duyệt & Giải ngân' : 'Từ chối lệnh'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
