'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZIconTile,
  ZPill,
  zText
} from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { useHotWalletBalance, useRetryPayout } from '../api/queries';
import { toast } from 'sonner';

interface AdminHotWalletCardProps {
  failedWithdrawals?: Array<{
    id: string;
    amount: number;
    payoutAddress?: string;
  }>;
}

function handleCopy(address: string) {
  void navigator.clipboard.writeText(address);
  toast.success('Đã sao chép địa chỉ ví nóng!');
}

export function AdminHotWalletCard({ failedWithdrawals = [] }: AdminHotWalletCardProps) {
  const { data: hotWallet, isLoading, refetch } = useHotWalletBalance(true);
  const retryPayout = useRetryPayout();

  const handleRetry = async (withdrawalId: string) => {
    try {
      await retryPayout.mutateAsync(withdrawalId);
      toast.success(`Đã xếp hàng phát sóng lại cho lệnh ${withdrawalId}!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi khi phát sóng lại';
      toast.error(msg);
    }
  };

  return (
    <ZCard tint className='relative overflow-hidden'>
      <ZCardHeader
        title={
          <div className='flex items-center gap-3'>
            <ZIconTile tone='pri' size='md'>
              <Icons.coin className='size-5' />
            </ZIconTile>
            <div>
              <div className='flex items-center gap-2'>
                <span className='text-sm font-semibold text-z-fg'>
                  Ví Nóng Thanh Khoản (Hot Wallet)
                </span>
                <ZPill tone='pri'>SUPER ADMIN</ZPill>
              </div>
              <p className='text-xs text-z-muted'>
                Giám sát quỹ thanh khoản EVM tự động và xử lý lệnh lỗi.
              </p>
            </div>
          </div>
        }
        action={
          <ZButton
            variant='soft'
            size='sm'
            onClick={() => refetch()}
            disabled={isLoading}
            className='gap-1.5'
          >
            <Icons.refresh className={cn('size-3.5', isLoading && 'animate-spin')} />
            <span>Làm mới</span>
          </ZButton>
        }
      />

      <ZCardBody className='gap-4 pt-2'>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
          <div className='p-3.5 rounded-xl bg-z-sunken border border-z-line-soft space-y-1'>
            <span className={cn(zText.eyebrow, 'text-[11px] uppercase tracking-wider block')}>
              Số Dư Quỹ Giải Ngân
            </span>
            <div className={cn(zText.mid, 'text-z-primary')}>
              {isLoading
                ? 'Đang tải...'
                : `$${(hotWallet?.balance ?? 0).toLocaleString()} ${hotWallet?.currency ?? 'USDT'}`}
            </div>
          </div>

          <div className='p-3.5 rounded-xl bg-z-sunken border border-z-line-soft space-y-1'>
            <span className={cn(zText.eyebrow, 'text-[11px] uppercase tracking-wider block')}>
              Địa Chỉ EVM Hot-Wallet
            </span>
            <div className='flex items-center justify-between font-mono text-xs font-semibold text-z-fg pt-1'>
              <span>
                {hotWallet?.address
                  ? `${hotWallet.address.slice(0, 10)}...${hotWallet.address.slice(-6)}`
                  : 'Chưa cấu hình'}
              </span>
              {hotWallet?.address && (
                <button
                  type='button'
                  onClick={() => handleCopy(hotWallet.address)}
                  className='p-1 rounded-md hover:bg-z-hover text-z-muted hover:text-z-fg transition-colors'
                  aria-label='Sao chép địa chỉ ví'
                >
                  <Icons.copy className='size-3.5' />
                </button>
              )}
            </div>
          </div>
        </div>

        {failedWithdrawals.length > 0 && (
          <div className='p-3 rounded-xl bg-z-down-soft border border-z-down/30 space-y-2'>
            <div className='flex items-center justify-between'>
              <span className='text-xs font-bold text-z-down flex items-center gap-1.5'>
                <Icons.alertCircle className='size-4' />
                <span>Có {failedWithdrawals.length} lệnh rút lỗi cần can thiệp</span>
              </span>
            </div>
            <div className='space-y-1.5'>
              {failedWithdrawals.map((fw) => (
                <div
                  key={fw.id}
                  className='flex items-center justify-between bg-z-surface2 p-2 rounded-lg text-xs'
                >
                  <span className='font-mono text-z-fg'>
                    #{fw.id.slice(0, 8)} - {fw.amount} USDT
                  </span>
                  <ZButton
                    variant='soft'
                    size='sm'
                    onClick={() => handleRetry(fw.id)}
                    disabled={retryPayout.isPending}
                    className='h-7 text-xs px-2'
                  >
                    Phát sóng lại
                  </ZButton>
                </div>
              ))}
            </div>
          </div>
        )}
      </ZCardBody>
    </ZCard>
  );
}
