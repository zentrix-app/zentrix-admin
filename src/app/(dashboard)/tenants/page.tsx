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
import { toast } from 'sonner';

export enum TenantStatus {
  ACTIVE = 'ACTIVE',
  MAINTENANCE = 'MAINTENANCE'
}

interface TenantItem {
  id: string;
  code: string;
  name: string;
  status: TenantStatus;
  defaultRate: string;
  f0Status: string;
}

const DEFAULT_TENANTS: TenantItem[] = [
  {
    id: '00000000-0000-0000-0000-000000005101',
    code: 'sim',
    name: 'Broker Simulator (Dev)',
    status: TenantStatus.ACTIVE,
    defaultRate: '40%',
    f0Status: 'Đã gán F0 Master'
  },
  {
    id: 'binance-global-tenant',
    code: 'binance',
    name: 'Binance Exchange Partner',
    status: TenantStatus.ACTIVE,
    defaultRate: '35%',
    f0Status: 'Sẵn sàng cấu hình'
  },
  {
    id: 'okx-global-tenant',
    code: 'okx',
    name: 'OKX Partner Network',
    status: TenantStatus.ACTIVE,
    defaultRate: '30%',
    f0Status: 'Sẵn sàng cấu hình'
  }
];

export default function AdminTenantsPage() {
  const [tenants] = React.useState<TenantItem[]>(DEFAULT_TENANTS);
  const [tenantId, setTenantId] = React.useState('00000000-0000-0000-0000-000000005101');
  const [tenantUserId, setTenantUserId] = React.useState('00000000-0000-0000-0000-000000005201');
  const [rate, setRate] = React.useState('0.40');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSetF0 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId || !tenantUserId) {
      toast.error('Vui lòng nhập đầy đủ Tenant ID và Tenant User ID');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/broker/tenants/set-f0', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant_id: tenantId,
          tenant_user_id: tenantUserId,
          rate: parseFloat(rate) || 0.4
        })
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(json?.message || 'Lỗi khi gán F0 Master');
      }

      toast.success(
        `Thành công! Đã gán tài khoản ${tenantUserId} làm F0 Master cho sàn với tỷ lệ ${rate}`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối tới Gateway';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer
      pageEyebrow='HẠ TẦNG ĐỐI TÁC'
      pageTitle='Quản Trị Tenant & Gán F0 Master'
      pageDescription='Thiết lập liên kết sàn giao dịch, tỷ lệ chia sẻ hoa hồng và bảo vệ cấu trúc affiliate.'
    >
      <div className='space-y-6'>
        {/* Active Tenants List */}
        <ZCard className='overflow-hidden'>
          <ZCardHeader
            title='Danh Sách Sàn Đối Tác (Tenants)'
            className='border-b border-z-line pb-4'
          />
          <ZCardBody className='p-0'>
            <div className='divide-y divide-z-line-soft'>
              {tenants.map((t) => (
                <div
                  key={t.id}
                  className='p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-z-hover transition-colors'
                >
                  <div className='space-y-1'>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono text-xs font-bold px-2 py-0.5 rounded bg-z-primary-soft text-z-primary uppercase'>
                        {t.code}
                      </span>
                      <h4 className='text-sm font-bold text-z-fg'>{t.name}</h4>
                      <ZPill tone='up' dot>
                        {t.status}
                      </ZPill>
                    </div>
                    <p className='font-mono text-[11px] text-z-muted'>ID: {t.id}</p>
                  </div>

                  <div className='flex items-center gap-6 text-xs text-z-muted'>
                    <div>
                      <span className='text-[10px] uppercase font-bold text-z-muted block'>
                        Tỷ lệ mặc định
                      </span>
                      <span className='font-mono font-bold text-z-fg'>{t.defaultRate}</span>
                    </div>
                    <div>
                      <span className='text-[10px] uppercase font-bold text-z-muted block'>
                        Trạng thái F0
                      </span>
                      <span className='font-bold text-z-up'>{t.f0Status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ZCardBody>
        </ZCard>

        {/* Form: Set F0 Master */}
        <ZCard className='p-2'>
          <ZCardHeader
            title={
              <div className='flex items-center gap-2'>
                <Icons.shieldCheck className='size-4 text-z-primary' />
                <span>Cấu Hình F0 Master Cho Sàn</span>
              </div>
            }
            className='pb-2'
          />

          <ZCardBody className='pt-2'>
            <form onSubmit={handleSetF0} className='space-y-4'>
              <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                <div className='space-y-1.5'>
                  <label
                    htmlFor='tenant-id-input'
                    className='text-xs font-semibold text-z-muted uppercase'
                  >
                    Tenant ID
                  </label>
                  <input
                    id='tenant-id-input'
                    type='text'
                    value={tenantId}
                    onChange={(e) => setTenantId(e.target.value)}
                    required
                    placeholder='UUID của Tenant'
                    className={cn(zFieldClass, 'h-10 text-xs font-mono')}
                  />
                </div>

                <div className='space-y-1.5'>
                  <label
                    htmlFor='f0-user-id-input'
                    className='text-xs font-semibold text-z-muted uppercase'
                  >
                    F0 Tenant User ID
                  </label>
                  <input
                    id='f0-user-id-input'
                    type='text'
                    value={tenantUserId}
                    onChange={(e) => setTenantUserId(e.target.value)}
                    required
                    placeholder='ID tài khoản gốc'
                    className={cn(zFieldClass, 'h-10 text-xs font-mono')}
                  />
                </div>

                <div className='space-y-1.5'>
                  <label
                    htmlFor='rate-input'
                    className='text-xs font-semibold text-z-muted uppercase'
                  >
                    Tỷ Lệ Hoa Hồng (0.01 - 1.0)
                  </label>
                  <input
                    id='rate-input'
                    type='number'
                    step='0.01'
                    min='0.01'
                    max='1.0'
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    required
                    className={cn(zFieldClass, 'h-10 text-xs font-mono')}
                  />
                </div>
              </div>

              <div className='pt-2 flex justify-end'>
                <ZButton type='submit' variant='primary' disabled={isSubmitting} className='gap-2'>
                  {isSubmitting ? (
                    <Icons.spinner className='size-3.5 animate-spin' />
                  ) : (
                    <Icons.shieldCheck className='size-3.5' />
                  )}
                  <span>Xác Nhận Thiết Lập F0 Master</span>
                </ZButton>
              </div>
            </form>
          </ZCardBody>
        </ZCard>
      </div>
    </PageContainer>
  );
}
