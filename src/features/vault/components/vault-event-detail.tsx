import type { ReactNode } from 'react';
import { formatAmount } from '@/lib/format-number';
import { VaultEventType, type VaultEventDto } from '../api/types';
import { ROLE_LABEL, VAULT_ASSET } from '../constants';
import { VaultAddress } from './vault-address';

type Render = (e: VaultEventDto, addr: (a?: string) => ReactNode) => ReactNode;

const money = (v?: string) => `${formatAmount(v)} ${VAULT_ASSET}`;

const amountTo: Render = (e, addr) => (
  <>
    {money(e.amount)} → {addr(e.account)}
  </>
);

const roleChange = (verb: string): Render =>
  function RoleChange(e, addr) {
    return (
      <>
        {e.role ? ROLE_LABEL[e.role] : '?'} {verb} {addr(e.account)} · bởi {addr(e.counterparty)}
      </>
    );
  };

const adminMove: Render = (e, addr) => (
  <>
    {addr(e.account)} → {addr(e.counterparty)}
  </>
);

// One line per event type describing what changed on the vault
const RENDER: Record<VaultEventType, Render> = {
  [VaultEventType.PAID_OUT]: (e, addr) => (
    <>
      {money(e.amount)} → {addr(e.account)}{' '}
      <span className='text-z-muted'>(nhận {money(e.secondaryAmount)})</span>
    </>
  ),
  [VaultEventType.FUNDED]: (e, addr) => (
    <>
      +{money(e.amount)} từ {addr(e.account)}
    </>
  ),
  [VaultEventType.FEES_WITHDRAWN]: amountTo,
  [VaultEventType.TREASURY_WITHDRAWN]: amountTo,
  [VaultEventType.EXCESS_RESCUED]: amountTo,
  [VaultEventType.FEE_RECIPIENTS_CHANGED]: (e, addr) => (
    <>
      Phí relayer → {addr(e.account)} · phí dev → {addr(e.counterparty)}
    </>
  ),
  [VaultEventType.PAYOUT_LIMITS_CHANGED]: (e) => (
    <>
      Tối đa {money(e.amount)} mỗi lệnh · {money(e.secondaryAmount)} mỗi ngày
    </>
  ),
  [VaultEventType.ROLE_GRANTED]: roleChange('cấp cho'),
  [VaultEventType.ROLE_REVOKED]: roleChange('gỡ khỏi'),
  [VaultEventType.ADMIN_TRANSFER_STARTED]: adminMove,
  [VaultEventType.ADMIN_TRANSFER_CANCELLED]: (e, addr) => <>Huỷ chuyển cho {addr(e.account)}</>,
  [VaultEventType.ADMIN_TRANSFERRED]: adminMove,
  [VaultEventType.PAUSED_STATE_CHANGED]: (e) => (e.paused ? 'Vault bị tạm dừng' : 'Vault mở lại')
};

export function VaultEventDetail({
  event,
  explorerUrl
}: {
  event: VaultEventDto;
  explorerUrl: string | null;
}) {
  const addr = (a?: string) => <VaultAddress address={a} explorerUrl={explorerUrl} />;
  return (
    <span className='inline-flex flex-wrap items-center gap-1'>
      {RENDER[event.type](event, addr)}
    </span>
  );
}
