'use client';

import PageContainer from '@/components/layout/page-container';
import { ZButton, ZCard, ZCardBody, ZCardHeader } from '@/components/zentrix/primitives';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Icons } from '@/components/icons';
import { AdminHotWalletCard } from '@/features/payout/components/admin-hot-wallet-card';
import { PayoutStatusBadge } from '@/features/payout/components/payout-status-badge';
import { TxHashLink } from '@/features/payout/components/tx-hash-link';
import { PendingWithdrawalRow } from '@/features/wallet/components/pending-withdrawal-row';
import { useWithdrawalsHistory } from '@/features/wallet/api/queries';
import { WithdrawalStatus } from '@/features/wallet/api/types';
import { PayoutStatus } from '@/features/payout/api/types';

export default function AdminPayoutsPage() {
  const { data: history = [], refetch } = useWithdrawalsHistory();
  const pendingList = history.filter((w) => w.status === WithdrawalStatus.REQUESTED);
  const failedList = history.filter((w) => w.status === WithdrawalStatus.FAILED);

  return (
    <PageContainer
      pageEyebrow='QUẢN LÝ TÀI CHÍNH ON-CHAIN'
      pageTitle='Quản Lý Payout & Thanh Khoản On-chain'
      pageDescription='Xác nhận lệnh giải ngân hoa hồng, kiểm soát ví nóng EVM và phát sóng lại giao dịch lỗi.'
      pageHeaderAction={
        <ZButton variant='default' size='sm' onClick={() => refetch()} className='gap-2'>
          <Icons.refresh className='size-3.5' />
          <span>Làm Mới</span>
        </ZButton>
      }
    >
      <div className='space-y-6'>
        {/* 1. Hot Wallet Balance & Health Card */}
        <AdminHotWalletCard failedWithdrawals={failedList} />

        {/* 2. Operations Tabs */}
        <Tabs defaultValue='pending' className='w-full space-y-4'>
          <TabsList className='bg-z-surface2 p-1 rounded-xl border border-z-line'>
            <TabsTrigger
              value='pending'
              className='text-xs font-semibold gap-1.5 px-4 py-1.5 data-[state=active]:bg-z-primary data-[state=active]:text-z-on-primary rounded-lg text-z-muted transition-colors'
            >
              <Icons.clock className='size-3.5' />
              <span>Chờ Phê Duyệt ({pendingList.length})</span>
            </TabsTrigger>
            <TabsTrigger
              value='all'
              className='text-xs font-semibold gap-1.5 px-4 py-1.5 data-[state=active]:bg-z-primary data-[state=active]:text-z-on-primary rounded-lg text-z-muted transition-colors'
            >
              <Icons.history className='size-3.5' />
              <span>Toàn Bộ Lịch Sử ({history.length})</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab A: Pending Approvals */}
          <TabsContent value='pending' className='outline-none'>
            <ZCard className='overflow-hidden'>
              <ZCardHeader
                title='Hàng Đợi Lệnh Rút Chờ Phê Duyệt'
                className='border-b border-z-line pb-4'
              />
              <ZCardBody className='p-0'>
                {pendingList.length === 0 ? (
                  <div className='p-12 text-center space-y-3'>
                    <div className='mx-auto size-12 rounded-full bg-z-up-soft flex items-center justify-center text-z-up'>
                      <Icons.shieldCheck className='size-6' />
                    </div>
                    <p className='text-sm font-semibold text-z-fg'>
                      Không có lệnh rút nào đang chờ phê duyệt
                    </p>
                    <p className='text-xs text-z-muted'>
                      Mọi yêu cầu rút hoa hồng hiện tại đã được xử lý hoàn tất.
                    </p>
                  </div>
                ) : (
                  <div className='divide-y divide-z-line-soft'>
                    {pendingList.map((item) => (
                      <PendingWithdrawalRow key={item.id} item={item} />
                    ))}
                  </div>
                )}
              </ZCardBody>
            </ZCard>
          </TabsContent>

          {/* Tab B: All History */}
          <TabsContent value='all' className='outline-none'>
            <ZCard className='overflow-hidden'>
              <ZCardBody className='p-0'>
                {history.length === 0 ? (
                  <div className='p-12 text-center text-xs text-z-muted'>
                    Chưa ghi nhận lịch sử giao dịch payout nào.
                  </div>
                ) : (
                  <div className='divide-y divide-z-line-soft'>
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className='p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-z-hover transition-colors'
                      >
                        <div className='space-y-1'>
                          <div className='flex items-center gap-2'>
                            <span className='font-mono text-xs font-bold text-z-fg'>
                              #{item.id}
                            </span>
                            <PayoutStatusBadge status={item.status as unknown as PayoutStatus} />
                          </div>
                          <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-z-muted'>
                            <span>Đại lý: {item.userId}</span>
                            <span>Sàn: {item.tenantId}</span>
                            {item.txHash && <TxHashLink hash={item.txHash} />}
                          </div>
                        </div>

                        <div className='text-right'>
                          <p className='text-sm font-bold font-mono text-z-fg'>
                            {item.netAmount.toLocaleString()} {item.currency}
                          </p>
                          <p className='text-[10px] text-z-muted'>
                            {new Date(item.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ZCardBody>
            </ZCard>
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
