'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZCard, ZCardHeader } from '@/components/zentrix/primitives';
import { ReasonDialog } from '@/components/zentrix/reason-dialog';
import { ZFilterSelect } from '@/components/zentrix/z-filter-select';
import { ZPager } from '@/components/zentrix/z-pager';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { seesAllTenants } from '@/features/team/utils/access';
import { useScopedPage } from '@/features/tenants/hooks/use-scoped-page';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { shortAddress } from '@/features/tenants/utils/format';
import { formatDecimal } from '@/lib/decimal';
import { hasFailed } from '@/lib/query-group';
import { useDeposits, useIgnoreDeposit, useRestoreDeposit } from '../api/queries';
import { DepositStatus, type DepositDto, type SettlementAutomationDto } from '../api/types';
import { DEPOSIT_STATUS_META, TENANT_DEPOSIT_STATUSES } from '../constants';
import { settlementErrorText } from '../lib/error-text';
import { AssignDepositDialog } from './assign-deposit-dialog';
import { ChainReadNote } from './chain-read-note';
import { DepositsTable } from './deposits-table';

enum Ask {
  ASSIGN = 'ASSIGN',
  IGNORE = 'IGNORE'
}

interface DepositsCardProps {
  automation: SettlementAutomationDto;
  // Super admins only, like every settlement change
  canManage: boolean;
}

// USDT the treasury received; absent on a server that never read the chain
export function DepositsCard({ automation: { treasury }, canManage }: DepositsCardProps) {
  const { admin } = useCurrentAdmin();
  const { scope, tenants, byCode, tenant, scopeKnown } = useScopedTenant();
  const [picked, setPicked] = React.useState<DepositStatus>();
  const [page, setPage] = useScopedPage(scope);
  const [ask, setAsk] = React.useState<{ kind: Ask; deposit: DepositDto } | null>(null);
  const statuses =
    !tenant && seesAllTenants(admin) ? Object.values(DepositStatus) : TENANT_DEPOSIT_STATUSES;
  // One broker has no unknown deposits, so that filter ends when a broker is chosen
  const status = picked && statuses.includes(picked) ? picked : undefined;
  const list = useDeposits({ tenantId: tenant?.id, status, page, enabled: scopeKnown });
  const ignore = useIgnoreDeposit();
  const restore = useRestoreDeposit();
  const { data } = list;
  const close = () => setAsk(null);

  const runIgnore = async (deposit: DepositDto, reason: string) => {
    try {
      await ignore.mutateAsync({ id: deposit.id, reason });
      toast.success('Đã bỏ qua khoản này');
    } catch (err) {
      toast.error(settlementErrorText(err, 'Chưa bỏ qua được'));
    }
    close();
  };

  const runRestore = async ({ id }: DepositDto) => {
    try {
      await restore.mutateAsync(id);
      toast.success('Đã khôi phục khoản này');
    } catch (err) {
      toast.error(settlementErrorText(err, 'Chưa khôi phục được'));
    }
  };

  if (hasFailed(list)) {
    return <LoadErrorCard title='Không tải được USDT sàn chuyển đến' query={list} />;
  }
  if (!data) return treasury ? <Skeleton className='h-48 w-full rounded-[20px]' /> : null;
  if (!treasury && !status && data.total === 0) return null;

  return (
    <ZCard aria-label='USDT sàn chuyển đến'>
      <ZCardHeader
        title='USDT sàn chuyển đến'
        subtitle='Đọc từ blockchain, tự ghi vào kỳ đang mở của sàn. Giờ Việt Nam.'
        action={
          <ZFilterSelect
            ariaLabel='Lọc trạng thái khoản USDT'
            className='w-[170px]'
            anyLabel='Mọi trạng thái'
            value={status}
            onValueChange={(next) => {
              setPicked(next);
              setPage(1);
            }}
            options={statuses.map((s) => ({ value: s, label: DEPOSIT_STATUS_META[s].label }))}
          />
        }
      />
      <div className='px-6 pt-3 max-[760px]:px-4'>
        <ChainReadNote treasury={treasury} />
      </div>
      <DepositsTable
        rows={data.items}
        tenants={byCode}
        stale={list.isPlaceholderData}
        actions={
          canManage
            ? {
                onAssign: (deposit) => setAsk({ kind: Ask.ASSIGN, deposit }),
                onIgnore: (deposit) => setAsk({ kind: Ask.IGNORE, deposit }),
                onRestore: (deposit) => void runRestore(deposit),
                restoringId: restore.isPending ? restore.variables : undefined
              }
            : undefined
        }
      />
      <ZPager
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        noun='khoản'
        disabled={list.isPlaceholderData}
        onPageChange={setPage}
      />
      {ask?.kind === Ask.ASSIGN && (
        <AssignDepositDialog deposit={ask.deposit} tenants={tenants} onClose={close} />
      )}
      {ask?.kind === Ask.IGNORE && (
        <ReasonDialog
          title={`Bỏ qua ${formatDecimal(ask.deposit.amountUsd)} USDT?`}
          description={`Khoản từ ví ${shortAddress(ask.deposit.fromAddress)} sẽ không tính cho sàn nào. Bạn có thể khôi phục sau.`}
          confirmLabel='Bỏ qua khoản này'
          placeholder='Ví dụ: tiền nội bộ, không phải của sàn'
          pending={ignore.isPending}
          onConfirm={(reason) => void runIgnore(ask.deposit, reason)}
          onClose={close}
        />
      )}
    </ZCard>
  );
}
