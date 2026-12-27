'use client';

import * as React from 'react';
import { ZKv, ZPill, type ZTone } from '@/components/zentrix/primitives';
import { useMemberKyc } from '@/features/kyc/api/queries';
import { KYC_STATUS_META } from '@/features/kyc/constants';
import { useWalletAccount } from '@/features/wallet/api/account-queries';
import { WalletAccountStatus } from '@/features/wallet/api/types';
import { WALLET_STATUS_META } from '@/features/wallet/constants';
import { formatDecimal } from '@/lib/decimal';
import { formatAmount } from '@/lib/format-number';
import { hasFailed } from '@/lib/query-group';
import { memberHistory } from '../lib/member-history';
import type { WithdrawalView } from '../types';

const LOADING = 'Đang tải';
const UNREADABLE = 'Không đọc được';

interface PillMeta {
  tone: ZTone;
  label: string;
}

const KYC_NONE: PillMeta = { tone: 'warn', label: 'Chưa nộp hồ sơ' };
const KYC_UNKNOWN: PillMeta = { tone: 'neu', label: 'Không rõ' };

const pill = ({ tone, label }: PillMeta) => <ZPill tone={tone}>{label}</ZPill>;

function useKycPill(view: WithdrawalView): React.ReactNode {
  const query = useMemberKyc({ tenantId: view.tenantId, tenantUserId: view.user.id });
  if (hasFailed(query)) return UNREADABLE;
  if (!query.data) return LOADING;
  const { submitted, status } = query.data;
  if (submitted === false) return pill(KYC_NONE);
  return pill(status ? KYC_STATUS_META[status] : KYC_UNKNOWN);
}

interface ApprovalContextProps {
  view: WithdrawalView;
  rows: WithdrawalView[];
  // False when the page cap cut older withdrawals off the list
  complete: boolean;
}

// What an admin needs to know about the member before sending the money
export function ApprovalContext({ view, rows, complete }: ApprovalContextProps) {
  const account = useWalletAccount({ tenantId: view.tenantId, tenantUserId: view.user.id });
  const kyc = useKycPill(view);
  const history = React.useMemo(() => memberHistory(view, rows), [view, rows]);
  const wallet = account.data;
  const missing = hasFailed(account) ? UNREADABLE : LOADING;
  const newAddress: PillMeta = {
    tone: 'warn',
    label: complete ? 'Lần đầu nhận tiền' : 'Chưa thấy trong lệnh đã tải'
  };

  return (
    <section aria-label='Thông tin người rút'>
      <h3 className='m-0 text-[12px] font-semibold'>Trước khi duyệt</h3>
      <div className='text-[12px]'>
        <ZKv
          label='Tổng rút trong 24 giờ'
          value={`${formatAmount(history.windowAmount)} · ${history.windowCount} lệnh`}
        />
        <ZKv
          label={complete ? 'Đã rút thành công' : 'Đã rút thành công (lệnh đã tải)'}
          value={
            history.paidCount
              ? `${formatAmount(history.paidAmount)} · ${history.paidCount} lệnh`
              : 'Chưa có lệnh nào'
          }
        />
        <ZKv
          label='Địa chỉ ví nhận'
          value={history.paidToAddress ? `Đã nhận ${history.paidToAddress} lần` : pill(newAddress)}
        />
        <ZKv label='Xác minh danh tính' value={kyc} />
        <ZKv
          label='Khả dụng còn lại'
          value={wallet ? `${formatDecimal(wallet.available)} ${wallet.currency}` : missing}
        />
        <ZKv
          label='Ví thành viên'
          value={wallet ? pill(WALLET_STATUS_META[wallet.status]) : missing}
        />
        {wallet?.status === WalletAccountStatus.FROZEN && wallet.frozenReason && (
          <ZKv label='Lý do khóa' value={wallet.frozenReason} />
        )}
      </div>
    </section>
  );
}
