'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton, zText } from '@/components/zentrix/primitives';
import { ZConfirm } from '@/components/zentrix/z-confirm';
import { shortAddress } from '@/features/tenants/utils/format';
import { cn } from '@/lib/utils';
import { useRemoveBrokerWallet } from '../api/queries';
import type { BrokerWalletDto, TenantAutomationDto } from '../api/types';
import { settlementErrorText } from '../lib/error-text';
import { AddWalletDialog } from './add-wallet-dialog';

interface BrokerWalletsProps {
  automation: TenantAutomationDto;
  tenantName: string;
}

// Wallets a broker pays from; money from any other wallet waits for an admin to name its broker
export function BrokerWallets({ automation, tenantName }: BrokerWalletsProps) {
  const [adding, setAdding] = React.useState(false);
  const [asked, setAsked] = React.useState<BrokerWalletDto | null>(null);
  const remove = useRemoveBrokerWallet();
  const { wallets } = automation;

  const confirmRemove = async (wallet: BrokerWalletDto) => {
    try {
      await remove.mutateAsync(wallet.id);
      toast.success(`Đã gỡ ví ${shortAddress(wallet.address)}`);
    } catch (err) {
      toast.error(settlementErrorText(err, 'Chưa gỡ được ví'));
    }
    setAsked(null);
  };

  return (
    <section aria-label='Ví gửi của sàn'>
      <div className='mb-1 flex items-center justify-between gap-3'>
        <h3 className='m-0 text-[13px] font-semibold'>Ví gửi của sàn</h3>
        <ZButton size='sm' onClick={() => setAdding(true)}>
          <Icons.add aria-hidden='true' /> Thêm ví
        </ZButton>
      </div>
      {wallets.length === 0 && (
        <p className='text-z-muted m-0 text-[12px]'>
          Chưa có ví nào. USDT từ ví chưa đăng ký sẽ không tự ghi cho sàn.
        </p>
      )}
      <ul className='m-0 flex list-none flex-col p-0'>
        {wallets.map((w) => (
          <li
            key={w.id}
            className='border-z-line-soft flex items-center justify-between gap-3 border-t py-2 first:border-t-0'
          >
            <span className='min-w-0'>
              {w.label && (
                <span className='block text-[12px] font-semibold break-words'>{w.label}</span>
              )}
              <span className={cn(zText.mono, 'block text-[12px] break-all')}>{w.address}</span>
            </span>
            <ZButton
              size='sm'
              aria-label={`Gỡ ví ${w.label || w.address}`}
              onClick={() => setAsked(w)}
            >
              Gỡ
            </ZButton>
          </li>
        ))}
      </ul>
      {adding && (
        <AddWalletDialog
          tenantId={automation.tenantId}
          tenantName={tenantName}
          onClose={() => setAdding(false)}
        />
      )}
      {asked && (
        <ZConfirm
          open
          onOpenChange={(open) => !open && setAsked(null)}
          title={`Gỡ ví ${shortAddress(asked.address)}?`}
          description={`USDT chuyển đến sau này từ ví này không tự ghi cho ${tenantName} nữa. Tiền đã nhận vẫn là của sàn.`}
          confirmLabel='Gỡ ví'
          pending={remove.isPending}
          onConfirm={() => void confirmRemove(asked)}
        />
      )}
    </section>
  );
}
