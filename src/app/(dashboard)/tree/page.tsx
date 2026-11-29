'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZPill,
  zFieldClass,
  zText
} from '@/components/zentrix/primitives';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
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
      pageEyebrow='Thanh tra mạng lưới'
      pageTitle='Thanh Tra Cây Mạng Lưới Affiliate'
      pageDescription='Truy vấn phân cấp cây bảo trợ, tỷ lệ hưởng hoa hồng và nhánh giới thiệu toàn sàn.'
      pageHeaderAction={
        <ZButton size='sm' onClick={() => refetch()} disabled={isLoading}>
          <Icons.refresh className={cn('size-3.5', isLoading && 'animate-spin')} />
          <span>Làm Mới</span>
        </ZButton>
      }
    >
      <div className='flex flex-col gap-5'>
        <ZCard>
          <ZCardBody className='p-4 max-[760px]:p-4'>
            <form onSubmit={handleSearch} className='flex flex-col items-end gap-3 sm:flex-row'>
              <div className='w-full flex-1'>
                <label htmlFor='tree-tenant-id-input' className={zText.label}>
                  Tenant ID
                </label>
                <input
                  id='tree-tenant-id-input'
                  type='text'
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value)}
                  placeholder='Nhập Tenant ID'
                  className={cn(zFieldClass, zText.mono)}
                />
              </div>

              <div className='flex-1 space-y-1.5 w-full'>
                <label htmlFor='tree-user-id-input' className={zText.label}>
                  Root Tenant User ID (F0 / Đại lý gốc)
                </label>
                <input
                  id='tree-user-id-input'
                  type='text'
                  value={tenantUserId}
                  onChange={(e) => setTenantUserId(e.target.value)}
                  placeholder='Nhập User ID cần tra cứu'
                  className={cn(zFieldClass, zText.mono)}
                />
              </div>

              <ZButton type='submit' variant='primary' disabled={isLoading} className='shrink-0'>
                {isLoading ? (
                  <Icons.spinner className='size-3.5 animate-spin' />
                ) : (
                  <Icons.search className='size-3.5' />
                )}
                <span>Tra Cứu Cây</span>
              </ZButton>
            </form>
          </ZCardBody>
        </ZCard>

        <ZCard className='overflow-hidden'>
          <ZCardHeader
            title={
              <div className='flex items-center gap-2'>
                <Icons.history className='text-z-muted size-4' />
                <span>Phân Cấp Cây Giới Thiệu On-chain</span>
              </div>
            }
            className='border-z-line border-b pb-3'
          />

          <ZCardBody className='p-5 max-[760px]:p-4'>
            {isLoading ? (
              <div className='text-z-muted flex items-center justify-center gap-2 p-10 text-center text-[13px]'>
                <Icons.spinner className='text-z-muted size-4 animate-spin' />
                <span>Đang phân tích cấu trúc cây...</span>
              </div>
            ) : treeData ? (
              <div className='flex flex-col gap-3'>
                <div className='bg-z-sunken border-z-line-soft flex items-center justify-between rounded-lg border px-4 py-3'>
                  <div className='flex items-center gap-3'>
                    <div className='bg-z-primary-soft text-z-primary-text flex size-8 items-center justify-center rounded-lg text-xs font-semibold'>
                      F0
                    </div>
                    <div>
                      <h4 className='text-z-fg m-0 text-sm font-semibold'>
                        {treeData.name || treeData.id || 'Root IB Master'}
                      </h4>
                      <p className='text-z-muted font-mono text-[12px]'>
                        Mã giới thiệu: {treeData.referralCode || 'MASTER001'}
                      </p>
                    </div>
                  </div>
                  <div>
                    <ZPill tone='neu'>Tỷ lệ: {((treeData.rate ?? 0.4) * 100).toFixed(0)}%</ZPill>
                  </div>
                </div>

                <div className='border-z-line ml-4 flex flex-col gap-2 border-l pl-4'>
                  {(treeData.children || []).length === 0 ? (
                    <p className='text-z-muted text-[13px]'>
                      Chưa có nhánh cấp dưới trực tiếp (F1).
                    </p>
                  ) : (
                    treeData.children?.map((child, idx) => (
                      <div
                        key={child.id || idx}
                        className='border-z-line-soft bg-z-surface flex items-center justify-between rounded-lg border px-3.5 py-2.5'
                      >
                        <div className='flex items-center gap-2.5'>
                          <span className='bg-z-neutral-soft text-z-text2 flex size-6 items-center justify-center rounded-md text-[11px] font-semibold'>
                            F1
                          </span>
                          <div>
                            <p className='text-z-fg text-[13px] font-medium'>
                              {child.name || child.id}
                            </p>
                            <p className='text-z-muted font-mono text-[11.5px]'>
                              Ref: {child.referralCode}
                            </p>
                          </div>
                        </div>
                        <span className='num text-z-fg text-[13px] font-medium'>
                          {((child.rate ?? 0.2) * 100).toFixed(0)}%
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className='text-z-muted p-10 text-center text-[13px]'>
                Không tìm thấy dữ liệu cây phả hệ cho tài khoản này hoặc microservice chưa khởi tạo.
              </div>
            )}
          </ZCardBody>
        </ZCard>
      </div>
    </PageContainer>
  );
}
