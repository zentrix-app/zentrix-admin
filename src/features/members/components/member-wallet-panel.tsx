'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { ZButton, ZKv, ZPill } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { PanelError } from '@/features/tenants/components/detail/panel-error';
import { useWalletAccount } from '@/features/wallet/api/account-queries';
import { WalletAccountStatus, type WalletAccountDto } from '@/features/wallet/api/types';
import { WALLET_STATUS_META } from '@/features/wallet/constants';
import { formatDecimal } from '@/lib/decimal';
import { apiErrorMessage } from '@/lib/api-error';
import { formatAmount } from '@/lib/format-number';
import type { MemberDto } from '../api/types';
import { AdjustBalanceDialog } from './adjust-balance-dialog';
import { FreezeWalletDialog } from './freeze-wallet-dialog';
import { LedgerDialog } from './ledger-dialog';

enum WalletDialog {
  FREEZE = 'freeze',
  ADJUST = 'adjust',
  LEDGER = 'ledger'
}

function WalletFigures({ account }: { account: WalletAccountDto }) {
  const status = WALLET_STATUS_META[account.status];
  return (
    <div className='text-[13px]'>
      <ZKv
        label='Trạng thái ví'
        value={
          <ZPill tone={status.tone} dot>
            {status.label}
          </ZPill>
        }
      />
      {account.frozenReason && <ZKv label='Lý do khóa' value={account.frozenReason} />}
      <ZKv label='Chờ đối soát' value={`${formatDecimal(account.held)} ${account.currency}`} />
      <ZKv label='Khả dụng' value={`${formatDecimal(account.available)} ${account.currency}`} />
      <ZKv label='Đang rút' value={`${formatDecimal(account.pending)} ${account.currency}`} />
      <ZKv label='Đã rút' value={`${formatDecimal(account.withdrawn)} ${account.currency}`} />
    </div>
  );
}

const PANEL_CLASS = 'flex flex-col gap-3';
const PANEL_TITLE = <h3 className='m-0 text-[13px] font-semibold'>Ví</h3>;

// Figures of the member list, for accounts that may not open the wallet itself
function ListFigures({ member }: { member: MemberDto }) {
  return (
    <section aria-label='Ví của thành viên' className={PANEL_CLASS}>
      {PANEL_TITLE}
      <div className='text-[13px]'>
        <ZKv label='Chờ đối soát' value={formatAmount(member.heldBalance)} />
        <ZKv label='Khả dụng' value={formatAmount(member.availableBalance)} />
        <ZKv label='Đang rút' value={formatAmount(member.pendingBalance)} />
        <ZKv label='Đã rút' value={formatAmount(member.totalWithdrawn)} />
      </div>
    </section>
  );
}

export function MemberWalletPanel({ member }: { member: MemberDto }) {
  const { admin, can } = useCurrentAdmin();
  // Nothing until the role is known, so a refused request is never sent
  if (!admin) return null;
  return can(Capability.VIEW_WALLET, member.tenantId) ? (
    <LiveWallet member={member} />
  ) : (
    <ListFigures member={member} />
  );
}

// Live wallet of the member with the actions this admin may use
function LiveWallet({ member }: { member: MemberDto }) {
  const ref = { tenantId: member.tenantId, tenantUserId: member.id };
  const { data: account, error, isFetching, refetch } = useWalletAccount(ref);
  const { can } = useCurrentAdmin();
  const [dialog, setDialog] = React.useState<WalletDialog | null>(null);
  const close = () => setDialog(null);
  const frozen = account?.status === WalletAccountStatus.FROZEN;

  return (
    <section aria-label='Ví của thành viên' className={PANEL_CLASS}>
      {PANEL_TITLE}
      {error ? (
        <PanelError
          title='Không đọc được ví'
          detail={apiErrorMessage(error, 'Có lỗi khi tải dữ liệu')}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : account ? (
        <WalletFigures account={account} />
      ) : (
        <Skeleton className='h-28 w-full' />
      )}
      {account && !error && (
        <div className='flex flex-wrap gap-2'>
          <ZButton size='sm' onClick={() => setDialog(WalletDialog.LEDGER)}>
            <Icons.page /> Sổ cái
          </ZButton>
          {can(Capability.MANAGE_MEMBER, member.tenantId) && (
            <ZButton size='sm' onClick={() => setDialog(WalletDialog.FREEZE)}>
              <Icons.lock /> {frozen ? 'Mở khóa ví' : 'Khóa ví'}
            </ZButton>
          )}
          {can(Capability.ADJUST_BALANCE, member.tenantId) && (
            <ZButton size='sm' onClick={() => setDialog(WalletDialog.ADJUST)}>
              <Icons.zWallet /> Điều chỉnh số dư
            </ZButton>
          )}
        </div>
      )}
      {/* Mounted per opening, so every dialog starts clean and gets its own idempotency key */}
      {dialog === WalletDialog.LEDGER && (
        <LedgerDialog walletRef={ref} memberName={member.name} onClose={close} />
      )}
      {dialog === WalletDialog.FREEZE && account && (
        <FreezeWalletDialog
          walletRef={ref}
          memberName={member.name}
          frozen={frozen}
          onClose={close}
        />
      )}
      {dialog === WalletDialog.ADJUST && account && (
        <AdjustBalanceDialog
          walletRef={ref}
          memberName={member.name}
          account={account}
          onClose={close}
        />
      )}
    </section>
  );
}
