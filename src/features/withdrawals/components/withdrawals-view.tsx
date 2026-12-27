'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZDetailPane } from '@/components/zentrix/detail-pane';
import { ZButton, ZGrid, ZNote } from '@/components/zentrix/primitives';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { useRetained } from '@/features/usage/hooks/use-retained';
import { useDetailParam } from '@/hooks/use-detail-param';
import { useIsStacked } from '@/hooks/use-mobile';
import { useNow } from '@/hooks/use-now';
import { hasFailed } from '@/lib/query-group';
import { useRecheckOnChain, useWithdrawalViews } from '../api/queries';
import { WITHDRAWAL_PARAM } from '../constants';
import { SettleDialog, useRowSelection } from '../hooks/use-row-selection';
import { useWithdrawalFilters } from '../hooks/use-withdrawal-filters';
import { exportWithdrawalsCsv } from '../lib/export';
import { WithdrawalTab } from '../types';
import { ApproveDialog } from './approve-dialog';
import { ConfirmSuccessDialog } from './confirm-success-dialog';
import { RefundDialog } from './refund-dialog';
import { RejectDialog } from './reject-dialog';
import { WithdrawalDetail } from './withdrawal-detail';
import { WithdrawalListCard } from './withdrawal-list-card';

export function WithdrawalsView() {
  const now = useNow();
  const { can } = useCurrentAdmin();
  const list = useWithdrawalViews();
  const { rows, total, isLoading, isError, refetch } = list;
  const failed = hasFailed(list);
  // The page cap keeps only the newest rows; say so rather than show partial totals silently
  const complete = total <= rows.length;
  const { tenants, tenantsQuery, manyTenants } = useScopedTenant();
  const isStacked = useIsStacked();
  const detail = useDetailParam(WITHDRAWAL_PARAM, isStacked);
  const filters = useWithdrawalFilters(rows, !!list.data, detail.id);
  const selection = useRowSelection(filters.visible, detail, !!list.data);
  const recheck = useRecheckOnChain();
  const { active, dialog, dialogView } = selection;
  // The sheet keeps its content while it slides out; beside the list the column goes at once
  const retained = useRetained(active ?? null);
  const shown = isStacked ? retained : active;

  const tenantOptions = tenants.map((t) => ({ value: t.code, label: t.name }));

  const handleRecheck = () =>
    recheck.mutate(selection.checkedIds, {
      onSuccess: ({ checked, failed }) => {
        if (failed > 0) toast.error(`Đã kiểm tra ${checked} lệnh, ${failed} lệnh lỗi khi truy vấn`);
        else toast.success(`Đã kiểm tra lại ${checked} lệnh trên chain`);
        selection.clearChecked();
      }
    });

  const closeDialog = (open: boolean) => !open && selection.closeDialog();
  // The row may have left this tab, so look it up among all of them
  const showCurrentState = () => {
    selection.closeDialog();
    if (!dialogView) return;
    // The tab second: it keeps the params already in the address bar, the detail link does not
    detail.open(dialogView.id);
    filters.setTab(WithdrawalTab.ALL);
  };

  return (
    <PageContainer
      pageTitle='Lệnh rút'
      pageDescription={!complete && `Chỉ gồm ${rows.length}/${total} lệnh mới nhất`}
      pageHeaderAction={
        <ZButton
          onClick={() => exportWithdrawalsCsv(filters.visible)}
          disabled={filters.visible.length === 0}
        >
          <Icons.zDownload /> Xuất CSV
        </ZButton>
      }
    >
      <TenantsLoadNote query={tenantsQuery} />
      {failed && <LoadErrorCard title='Không tải được danh sách lệnh rút' query={list} />}
      {isError && !failed && (
        <ZNote className='border-z-down-soft bg-z-down-soft text-z-down-text items-center'>
          <Icons.alertCircle className='size-4 shrink-0' />
          <span className='flex-1'>
            Không cập nhật được danh sách lệnh rút, đang hiện số liệu cũ.
          </span>
          <ZButton size='sm' onClick={() => refetch()}>
            <Icons.refresh /> Thử lại
          </ZButton>
        </ZNote>
      )}
      {!failed && (
        <ZGrid>
          <WithdrawalListCard
            span={active ? 8 : 12}
            filters={filters}
            tenantOptions={tenantOptions}
            showTenant={manyTenants}
            now={now}
            loading={isLoading}
            activeId={active?.id}
            onActivate={detail.open}
            canRecheck={can(Capability.SETTLE_WITHDRAWAL)}
            checked={selection.checked}
            checkedCount={selection.checkedIds.length}
            onToggle={selection.toggle}
            onRecheck={handleRecheck}
            rechecking={recheck.isPending}
          />
          <ZDetailPane
            open={!!active}
            onClose={detail.close}
            title={shown ? `Lệnh rút ${shown.code}` : 'Lệnh rút'}
          >
            {shown && (
              <WithdrawalDetail
                view={shown}
                rows={rows}
                complete={complete}
                onAction={selection.openDialog}
                onClose={detail.close}
              />
            )}
          </ZDetailPane>
        </ZGrid>
      )}
      {dialogView && (
        <>
          <ApproveDialog
            key={`approve-${dialogView.id}`}
            view={dialogView}
            rows={rows}
            complete={complete}
            open={dialog === SettleDialog.APPROVE}
            onOpenChange={closeDialog}
            onStale={showCurrentState}
          />
          <RejectDialog
            key={`reject-${dialogView.id}`}
            view={dialogView}
            open={dialog === SettleDialog.REJECT}
            onOpenChange={closeDialog}
            onStale={showCurrentState}
          />
          <ConfirmSuccessDialog
            key={`confirm-${dialogView.id}`}
            view={dialogView}
            open={dialog === SettleDialog.CONFIRM}
            onOpenChange={closeDialog}
            onStale={showCurrentState}
          />
          <RefundDialog
            key={`refund-${dialogView.id}`}
            view={dialogView}
            open={dialog === SettleDialog.REFUND}
            onOpenChange={closeDialog}
            onStale={showCurrentState}
          />
        </>
      )}
    </PageContainer>
  );
}
