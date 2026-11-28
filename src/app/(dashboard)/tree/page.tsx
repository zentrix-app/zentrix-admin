'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { useQuery } from '@tanstack/react-query';

interface TreeNodeData {
  id?: string;
  name?: string;
  tier?: string;
  rate?: number;
  referralCode?: string;
  children?: TreeNodeData[];
}

export default function AdminTreePage() {
  const [tenantId, setTenantId] = React.useState('00000000-0000-0000-0000-000000005101');
  const [tenantUserId, setTenantUserId] = React.useState('00000000-0000-0000-0000-000000005201');
  const [queryKeyParams, setQueryKeyParams] = React.useState({ tenantId, tenantUserId });

  const {
    data: treeData,
    isLoading,
    refetch
  } = useQuery<TreeNodeData | null>({
    queryKey: ['admin', 'tree', queryKeyParams.tenantId, queryKeyParams.tenantUserId],
    queryFn: async () => {
      const res = await fetch(
        `/api/wallet/tree/${queryKeyParams.tenantId}/${queryKeyParams.tenantUserId}`
      );
      if (!res.ok) {
        return null;
      }
      const json = await res.json().catch(() => null);
      return json?.data || null;
    },
    enabled: !!queryKeyParams.tenantId && !!queryKeyParams.tenantUserId
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQueryKeyParams({ tenantId, tenantUserId });
  };

  return (
    <PageContainer
      pageTitle='Thanh Tra Cây Mạng Lưới Affiliate'
      pageDescription='Truy vấn phân cấp cây bảo trợ, tỷ lệ hưởng hoa hồng và nhánh giới thiệu toàn sàn.'
      pageHeaderAction={
        <Button
          variant='outline'
          size='sm'
          onClick={() => refetch()}
          disabled={isLoading}
          className='text-xs font-bold gap-2 rounded-xl border-border/60'
        >
          <Icons.refresh className={`size-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Làm Mới</span>
        </Button>
      }
    >
      <div className='space-y-6'>
        {/* Search Bar Card */}
        <Card className='bg-card/40 border border-border/50 rounded-2xl shadow-xl p-6'>
          <form onSubmit={handleSearch} className='flex flex-col sm:flex-row items-end gap-4'>
            <div className='flex-1 space-y-1.5 w-full'>
              <label
                htmlFor='tree-tenant-id-input'
                className='text-xs font-bold text-muted-foreground uppercase'
              >
                Tenant ID
              </label>
              <input
                id='tree-tenant-id-input'
                type='text'
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
                placeholder='Nhập Tenant ID'
                className='w-full bg-muted/20 border border-border/50 rounded-xl px-3.5 py-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary'
              />
            </div>

            <div className='flex-1 space-y-1.5 w-full'>
              <label
                htmlFor='tree-user-id-input'
                className='text-xs font-bold text-muted-foreground uppercase'
              >
                Root Tenant User ID (F0 / Đại lý gốc)
              </label>
              <input
                id='tree-user-id-input'
                type='text'
                value={tenantUserId}
                onChange={(e) => setTenantUserId(e.target.value)}
                placeholder='Nhập User ID cần tra cứu'
                className='w-full bg-muted/20 border border-border/50 rounded-xl px-3.5 py-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary'
              />
            </div>

            <Button
              type='submit'
              disabled={isLoading}
              className='h-9.5 px-5 bg-primary hover:bg-primary/90 text-primary-foreground font-black text-xs gap-2 rounded-xl shrink-0'
            >
              {isLoading ? (
                <Icons.spinner className='size-3.5 animate-spin' />
              ) : (
                <Icons.search className='size-3.5' />
              )}
              <span>Tra Cứu Cây</span>
            </Button>
          </form>
        </Card>

        {/* Tree Display Card */}
        <Card className='bg-card/40 border border-border/50 rounded-2xl shadow-xl overflow-hidden'>
          <CardHeader className='pb-4 border-b border-border/20'>
            <CardTitle className='text-base font-black text-foreground flex items-center gap-2'>
              <Icons.history className='size-4 text-primary' />
              <span>Phân Cấp Cây Giới Thiệu On-chain</span>
            </CardTitle>
            <CardDescription className='text-xs text-muted-foreground'>
              Hiển thị cấu trúc cây đa cấp từ Node gốc xuống các nhánh cấp dưới.
            </CardDescription>
          </CardHeader>

          <CardContent className='p-6'>
            {isLoading ? (
              <div className='p-12 text-center text-xs text-muted-foreground flex items-center justify-center gap-2'>
                <Icons.spinner className='size-4 animate-spin text-primary' />
                <span>Đang phân tích cấu trúc cây...</span>
              </div>
            ) : treeData ? (
              <div className='space-y-4'>
                <div className='p-4 rounded-xl bg-muted/15 border border-border/30 flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='size-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-black text-xs'>
                      F0
                    </div>
                    <div>
                      <h4 className='text-sm font-black text-foreground'>
                        {treeData.name || treeData.id || 'Root IB Master'}
                      </h4>
                      <p className='text-[11px] font-mono text-muted-foreground'>
                        Mã giới thiệu: {treeData.referralCode || 'MASTER001'}
                      </p>
                    </div>
                  </div>
                  <div className='text-right'>
                    <span className='px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-black'>
                      Tỷ lệ: {((treeData.rate ?? 0.4) * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                <div className='pl-6 border-l-2 border-primary/20 space-y-3 mt-4'>
                  {(treeData.children || []).length === 0 ? (
                    <p className='text-xs text-muted-foreground italic pl-2'>
                      Chưa có nhánh cấp dưới trực tiếp (F1).
                    </p>
                  ) : (
                    treeData.children?.map((child, idx) => (
                      <div
                        key={child.id || idx}
                        className='p-3.5 rounded-xl bg-card/60 border border-border/30 flex items-center justify-between'
                      >
                        <div className='flex items-center gap-2.5'>
                          <span className='size-6 rounded-lg bg-muted/30 text-muted-foreground flex items-center justify-center text-[10px] font-bold'>
                            F1
                          </span>
                          <div>
                            <p className='text-xs font-bold text-foreground'>
                              {child.name || child.id}
                            </p>
                            <p className='text-[10px] font-mono text-muted-foreground'>
                              Ref: {child.referralCode}
                            </p>
                          </div>
                        </div>
                        <span className='text-xs font-mono font-bold text-foreground'>
                          {((child.rate ?? 0.2) * 100).toFixed(0)}%
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className='p-12 text-center text-xs text-muted-foreground'>
                Không tìm thấy dữ liệu cây phả hệ cho tài khoản này hoặc microservice chưa khởi tạo.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
