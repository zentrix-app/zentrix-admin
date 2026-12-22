'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';
import { ZButton, ZGrid, ZNote } from '@/components/zentrix/primitives';
import { StatStrip } from '@/components/zentrix/stat-strip';
import { useTenants } from '@/features/tenants/api/queries';
import { ALL_TENANTS } from '@/features/tenants/tenant-scope';
import { useNow } from '@/hooks/use-now';
import { useRecheckOnChain, useWithdrawalViews } from '../api/queries';
import { PAGE_EYEBROW } from '../constants';
import { SettleDialog, useRowSelection } from '../hooks/use-row-selection';
import { useWithdrawalFilters } from '../hooks/use-withdrawal-filters';
import { exportWithdrawalsCsv } from '../lib/export';
import { buildWithdrawalStats } from '../lib/stats';
import { ConfirmSuccessDialog } from './confirm-success-dialog';
import { RefundDialog } from './refund-dialog';
import { WithdrawalDetail } from './withdrawal-detail';
import { WithdrawalDetailPlaceholder } from './withdrawal-detail-placeholder';
import { WithdrawalListCard } from './withdrawal-list-card';

const STAT_SKELETON = <Skeleton className='h-[31px] w-24' />;

export function WithdrawalsView() {
  const now = useNow();
  const { rows, total, isLoading, isError, refetch } = useWithdrawalViews();
  // The page cap keeps only the newest rows; say so rather than show partial totals silently
  const eyebrow =
    total > rows.length ? `${PAGE_EYEBROW} · ${rows.length}/${total} lệnh mới nhất` : PAGE_EYEBROW;
  const { data: tenants = [] } = useTenants();
  const filters = useWithdrawalFilters(rows);
  const selection = useRowSelection(filters.visible);
  const recheck = useRecheckOnChain();
  const { active, dialog, dialogView } = selection;

  const tenantOptions = tenants.map((t) => ({ value: t.code, label: t.name }));
  const stats = buildWithdrawalStats(filters.scoped, now).map((item) =>
    isLoading ? { ...item, value: STAT_SKELETON, unit: undefined } : item
  );

  const handleRecheck = () =>
    recheck.mutate(selection.checkedIds, {
      onSuccess: ({ checked, failed }) => {
        if (failed > 0) toast.error(`Đã kiểm tra ${checked} lệnh, ${failed} lệnh lỗi khi truy vấn`);
        else toast.success(`Đã kiểm tra lại ${checked} lệnh trên chain`);
        selection.clearChecked();
      }
    });

  const closeDialog = (open: boolean) => !open && selection.closeDialog();

  return (
    <PageContainer
      pageEyebrow={eyebrow}
      pageTitle='Lệnh rút'
      pageHeaderAction={
        <ZButton
          onClick={() => exportWithdrawalsCsv(filters.visible)}
          disabled={filters.visible.length === 0}
        >
          <Icons.zDownload /> Xuất CSV
        </ZButton>
      }
    >
      {isError && (
        <ZNote className='border-z-down-soft bg-z-down-soft text-z-down-text items-center'>
          <Icons.alertCircle className='size-4 shrink-0' />
          <span className='flex-1'>Không tải được danh sách lệnh rút.</span>
          <ZButton size='sm' onClick={() => refetch()}>
            <Icons.refresh /> Thử lại
          </ZButton>
        </ZNote>
      )}
      <StatStrip ariaLabel='Số liệu' items={stats} />
      <ZGrid>
        <WithdrawalListCard
          filters={filters}
          tenantOptions={tenantOptions}
          showTenantFilter={filters.scope === ALL_TENANTS}
          now={now}
          loading={isLoading}
          activeId={active?.id}
          onActivate={selection.setActiveId}
          checked={selection.checked}
          checkedCount={selection.checkedIds.length}
          onToggle={selection.toggle}
          onRecheck={handleRecheck}
          rechecking={recheck.isPending}
        />
        {active ? (
          <WithdrawalDetail
            view={active}
            onConfirm={() => selection.openDialog(SettleDialog.CONFIRM)}
            onRefund={() => selection.openDialog(SettleDialog.REFUND)}
          />
        ) : (
          <WithdrawalDetailPlaceholder loading={isLoading} />
        )}
      </ZGrid>
      {dialogView && (
        <>
          <ConfirmSuccessDialog
            key={`confirm-${dialogView.id}`}
            view={dialogView}
            open={dialog === SettleDialog.CONFIRM}
            onOpenChange={closeDialog}
          />
          <RefundDialog
            key={`refund-${dialogView.id}`}
            view={dialogView}
            open={dialog === SettleDialog.REFUND}
            onOpenChange={closeDialog}
          />
        </>
      )}
    </PageContainer>
  );
}
