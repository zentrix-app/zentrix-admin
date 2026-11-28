'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZPill,
  zFieldClass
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
      pageEyebrow='THANH TRA MẠNG LƯỚI'
      pageTitle='Thanh Tra Cây Mạng Lưới Affiliate'
      pageDescription='Truy vấn phân cấp cây bảo trợ, tỷ lệ hưởng hoa hồng và nhánh giới thiệu toàn sàn.'
      pageHeaderAction={
        <ZButton
          variant='default'
          size='sm'
          onClick={() => refetch()}
          disabled={isLoading}
          className='gap-2'
        >
          <Icons.refresh className={cn('size-3.5', isLoading && 'animate-spin')} />
          <span>Làm Mới</span>
        </ZButton>
      }
    >
      <div className='space-y-6'>
        {/* Search Bar Card */}
        <ZCard>
          <ZCardBody className='p-6'>
            <form onSubmit={handleSearch} className='flex flex-col sm:flex-row items-end gap-4'>
              <div className='flex-1 space-y-1.5 w-full'>
                <label
                  htmlFor='tree-tenant-id-input'
                  className='text-xs font-semibold text-z-muted uppercase'
                >
                  Tenant ID
                </label>
                <input
                  id='tree-tenant-id-input'
                  type='text'
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value)}
                  placeholder='Nhập Tenant ID'
                  className={cn(zFieldClass, 'h-10 text-xs font-mono')}
                />
              </div>

              <div className='flex-1 space-y-1.5 w-full'>
                <label
                  htmlFor='tree-user-id-input'
                  className='text-xs font-semibold text-z-muted uppercase'
                >
                  Root Tenant User ID (F0 / Đại lý gốc)
                </label>
                <input
                  id='tree-user-id-input'
                  type='text'
                  value={tenantUserId}
                  onChange={(e) => setTenantUserId(e.target.value)}
                  placeholder='Nhập User ID cần tra cứu'
                  className={cn(zFieldClass, 'h-10 text-xs font-mono')}
                />
              </div>

              <ZButton
                type='submit'
                variant='primary'
                disabled={isLoading}
                className='gap-2 shrink-0 h-10'
              >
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

        {/* Tree Display Card */}
        <ZCard className='overflow-hidden'>
          <ZCardHeader
            title={
              <div className='flex items-center gap-2'>
                <Icons.history className='size-4 text-z-primary' />
                <span>Phân Cấp Cây Giới Thiệu On-chain</span>
              </div>
            }
            className='border-b border-z-line pb-4'
          />

          <ZCardBody className='p-6'>
            {isLoading ? (
              <div className='p-12 text-center text-xs text-z-muted flex items-center justify-center gap-2'>
                <Icons.spinner className='size-4 animate-spin text-z-primary' />
                <span>Đang phân tích cấu trúc cây...</span>
              </div>
            ) : treeData ? (
              <div className='space-y-4'>
                <div className='p-4 rounded-xl bg-z-sunken border border-z-line-soft flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='size-9 rounded-xl bg-z-primary-soft text-z-primary flex items-center justify-center font-bold text-xs'>
                      F0
                    </div>
                    <div>
                      <h4 className='text-sm font-bold text-z-fg'>
                        {treeData.name || treeData.id || 'Root IB Master'}
                      </h4>
                      <p className='text-[11px] font-mono text-z-muted'>
                        Mã giới thiệu: {treeData.referralCode || 'MASTER001'}
                      </p>
                    </div>
                  </div>
                  <div>
                    <ZPill tone='up'>Tỷ lệ: {((treeData.rate ?? 0.4) * 100).toFixed(0)}%</ZPill>
                  </div>
                </div>

                <div className='pl-6 border-l-2 border-z-primary-line space-y-3 mt-4'>
                  {(treeData.children || []).length === 0 ? (
                    <p className='text-xs text-z-muted italic pl-2'>
                      Chưa có nhánh cấp dưới trực tiếp (F1).
                    </p>
                  ) : (
                    treeData.children?.map((child, idx) => (
                      <div
                        key={child.id || idx}
                        className='p-3.5 rounded-xl bg-z-surface2 border border-z-line-soft flex items-center justify-between'
                      >
                        <div className='flex items-center gap-2.5'>
                          <span className='size-6 rounded-lg bg-z-neutral-soft text-z-text2 flex items-center justify-center text-[10px] font-bold'>
                            F1
                          </span>
                          <div>
                            <p className='text-xs font-bold text-z-fg'>{child.name || child.id}</p>
                            <p className='text-[10px] font-mono text-z-muted'>
                              Ref: {child.referralCode}
                            </p>
                          </div>
                        </div>
                        <span className='text-xs font-mono font-bold text-z-fg'>
                          {((child.rate ?? 0.2) * 100).toFixed(0)}%
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className='p-12 text-center text-xs text-z-muted'>
                Không tìm thấy dữ liệu cây phả hệ cho tài khoản này hoặc microservice chưa khởi tạo.
              </div>
            )}
          </ZCardBody>
        </ZCard>
      </div>
    </PageContainer>
  );
}
