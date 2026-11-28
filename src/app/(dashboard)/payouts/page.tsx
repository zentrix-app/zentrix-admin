'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Icons } from '@/components/icons';
import { AdminHotWalletCard } from '@/features/payout/components/admin-hot-wallet-card';
import { PayoutStatusBadge } from '@/features/payout/components/payout-status-badge';
import { TxHashLink } from '@/features/payout/components/tx-hash-link';
import { useWithdrawalsHistory } from '@/features/wallet/api/queries';
import { WithdrawalStatus } from '@/features/wallet/api/types';
import { PayoutStatus } from '@/features/payout/api/types';
import { toast } from 'sonner';

export default function AdminPayoutsPage() {
  const { data: history = [], refetch } = useWithdrawalsHistory();
  const [processingId, setProcessingId] = React.useState<string | null>(null);

  // Filter pending vs completed/failed
  const pendingList = history.filter((w) => w.status === WithdrawalStatus.REQUESTED);
  const failedList = history.filter((w) => w.status === WithdrawalStatus.FAILED);

  const handleConfirm = async (id: string) => {
    setProcessingId(id);
    try {
      const res = await fetch(`/api/wallet/withdrawals/${id}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.message || 'Không thể phê duyệt lệnh rút');
      }
      toast.success(`Đã phê duyệt và kích hoạt giải ngân lệnh ${id}!`);
      refetch();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi khi phê duyệt lệnh';
      toast.error(msg);
    } finally {
      setProcessingId(null);
    }
  };

  const handleFail = async (id: string) => {
    setProcessingId(id);
    try {
      const res = await fetch(`/api/wallet/withdrawals/${id}/fail`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Admin rejected' })
      });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.message || 'Không thể từ chối lệnh rút');
      }
      toast.success(`Đã từ chối lệnh ${id} và hoàn số dư cho đại lý!`);
      refetch();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi khi từ chối lệnh';
      toast.error(msg);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <PageContainer
      pageTitle='Quản Lý Payout & Thanh Khoản On-chain'
      pageDescription='Xác nhận lệnh giải ngân hoa hồng, kiểm soát ví nóng EVM và phát sóng lại giao dịch lỗi.'
      pageHeaderAction={
        <Button
          variant='outline'
          size='sm'
          onClick={() => refetch()}
          className='text-xs font-bold gap-2 rounded-xl border-border/60'
        >
          <Icons.refresh className='size-3.5' />
          <span>Làm Mới</span>
        </Button>
      }
    >
      <div className='space-y-6'>
        {/* 1. Hot Wallet Balance & Health Card */}
        <AdminHotWalletCard failedWithdrawals={failedList} />

        {/* 2. Operations Tabs */}
        <Tabs defaultValue='pending' className='w-full space-y-4'>
          <TabsList className='bg-muted/30 p-1 rounded-xl border border-border/40'>
            <TabsTrigger
              value='pending'
              className='text-xs font-bold gap-1.5 px-4 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg'
            >
              <Icons.clock className='size-3.5' />
              <span>Chờ Phê Duyệt ({pendingList.length})</span>
            </TabsTrigger>
            <TabsTrigger
              value='all'
              className='text-xs font-bold gap-1.5 px-4 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg'
            >
              <Icons.history className='size-3.5' />
              <span>Toàn Bộ Lịch Sử ({history.length})</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab A: Pending Approvals */}
          <TabsContent value='pending' className='outline-none'>
            <Card className='bg-card/40 border border-border/50 rounded-2xl shadow-xl overflow-hidden'>
              <CardHeader className='pb-3 border-b border-border/20'>
                <div className='flex items-center justify-between'>
                  <div className='space-y-0.5'>
                    <CardTitle className='text-base font-black text-foreground'>
                      Hàng Đợi Lệnh Rút Chờ Phê Duyệt
                    </CardTitle>
                    <CardDescription className='text-xs text-muted-foreground'>
                      Nhấn Phê Duyệt để kích hoạt PayoutWorker giải ngân token on-chain.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className='p-0'>
                {pendingList.length === 0 ? (
                  <div className='p-12 text-center space-y-3'>
                    <div className='mx-auto size-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400'>
                      <Icons.shieldCheck className='size-6' />
                    </div>
                    <p className='text-sm font-bold text-foreground'>
                      Không có lệnh rút nào đang chờ phê duyệt
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      Mọi yêu cầu rút hoa hồng hiện tại đã được xử lý hoàn tất.
                    </p>
                  </div>
                ) : (
                  <div className='divide-y divide-border/20'>
                    {pendingList.map((item) => (
                      <div
                        key={item.id}
                        className='p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-muted/10 transition-colors'
                      >
                        <div className='space-y-1.5'>
                          <div className='flex items-center gap-2'>
                            <span className='font-mono text-xs font-black text-foreground'>
                              #{item.id.slice(0, 8)}
                            </span>
                            <PayoutStatusBadge status={item.status as unknown as PayoutStatus} />
                          </div>
                          <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground'>
                            <span>
                              Đại lý: <strong className='text-foreground'>{item.userId}</strong>
                            </span>
                            <span>
                              Địa chỉ:{' '}
                              <span className='font-mono text-foreground'>
                                {item.payoutAddress
                                  ? `${item.payoutAddress.slice(0, 8)}...${item.payoutAddress.slice(-6)}`
                                  : 'N/A'}
                              </span>
                            </span>
                            <span>Thời gian: {new Date(item.createdAt).toLocaleTimeString()}</span>
                          </div>
                        </div>

                        <div className='flex items-center justify-between sm:justify-end gap-3'>
                          <div className='text-right'>
                            <p className='text-base font-black font-mono text-primary'>
                              +{item.netAmount.toLocaleString()} {item.currency}
                            </p>
                            <p className='text-[10px] text-muted-foreground font-medium'>
                              Phí mạng: {item.fee} {item.currency}
                            </p>
                          </div>
                          <div className='flex items-center gap-1.5'>
                            <Button
                              size='sm'
                              onClick={() => handleConfirm(item.id)}
                              disabled={processingId === item.id}
                              className='h-8 bg-primary hover:bg-primary/90 text-primary-foreground font-black text-xs gap-1.5 rounded-lg px-3'
                            >
                              {processingId === item.id ? (
                                <Icons.spinner className='size-3.5 animate-spin' />
                              ) : (
                                <Icons.check className='size-3.5' />
                              )}
                              <span>Duyệt</span>
                            </Button>
                            <Button
                              size='sm'
                              variant='ghost'
                              onClick={() => handleFail(item.id)}
                              disabled={processingId === item.id}
                              className='h-8 text-destructive hover:bg-destructive/10 font-bold text-xs gap-1 rounded-lg px-2.5'
                            >
                              <Icons.x className='size-3.5' />
                              <span>Từ chối</span>
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab B: All History */}
          <TabsContent value='all' className='outline-none'>
            <Card className='bg-card/40 border border-border/50 rounded-2xl shadow-xl overflow-hidden'>
              <CardContent className='p-0'>
                {history.length === 0 ? (
                  <div className='p-12 text-center text-xs text-muted-foreground'>
                    Chưa ghi nhận lịch sử giao dịch payout nào.
                  </div>
                ) : (
                  <div className='divide-y divide-border/20'>
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className='p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-muted/10 transition-colors'
                      >
                        <div className='space-y-1'>
                          <div className='flex items-center gap-2'>
                            <span className='font-mono text-xs font-bold text-foreground'>
                              #{item.id}
                            </span>
                            <PayoutStatusBadge status={item.status as unknown as PayoutStatus} />
                          </div>
                          <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground'>
                            <span>Đại lý: {item.userId}</span>
                            <span>Sàn (Tenant): {item.tenantId}</span>
                            {item.txHash && <TxHashLink hash={item.txHash} />}
                          </div>
                        </div>

                        <div className='text-right'>
                          <p className='text-sm font-black font-mono text-foreground'>
                            {item.netAmount.toLocaleString()} {item.currency}
                          </p>
                          <p className='text-[10px] text-muted-foreground'>
                            {new Date(item.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
