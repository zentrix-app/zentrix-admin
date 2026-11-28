'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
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
      pageTitle='Quản Trị Tenant & Gán F0 Master'
      pageDescription='Thiết lập liên kết sàn giao dịch, tỷ lệ chia sẻ hoa hồng và bảo vệ cấu trúc affiliate.'
    >
      <div className='space-y-6'>
        {/* Active Tenants List */}
        <Card className='bg-card/40 border border-border/50 rounded-2xl shadow-xl overflow-hidden'>
          <CardHeader className='pb-4 border-b border-border/20'>
            <CardTitle className='text-base font-black text-foreground'>
              Danh Sách Sàn Đối Tác (Tenants)
            </CardTitle>
            <CardDescription className='text-xs text-muted-foreground'>
              Các sàn giao dịch đang kết nối hạ tầng phân phối hoa hồng đa cấp Zentrix.
            </CardDescription>
          </CardHeader>
          <CardContent className='p-0'>
            <div className='divide-y divide-border/20'>
              {tenants.map((t) => (
                <div
                  key={t.id}
                  className='p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-muted/10 transition-colors'
                >
                  <div className='space-y-1'>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono text-xs font-black px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 uppercase'>
                        {t.code}
                      </span>
                      <h4 className='text-sm font-black text-foreground'>{t.name}</h4>
                      <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase'>
                        {t.status}
                      </span>
                    </div>
                    <p className='font-mono text-[11px] text-muted-foreground'>ID: {t.id}</p>
                  </div>

                  <div className='flex items-center gap-6 text-xs text-muted-foreground'>
                    <div>
                      <span className='text-[10px] uppercase font-bold text-muted-foreground block'>
                        Tỷ lệ mặc định
                      </span>
                      <span className='font-mono font-bold text-foreground'>{t.defaultRate}</span>
                    </div>
                    <div>
                      <span className='text-[10px] uppercase font-bold text-muted-foreground block'>
                        Trạng thái F0
                      </span>
                      <span className='font-bold text-emerald-400'>{t.f0Status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Form: Set F0 Master */}
        <Card className='bg-card/40 border border-border/50 rounded-2xl shadow-xl p-6'>
          <CardHeader className='p-0 pb-4'>
            <CardTitle className='text-base font-black text-foreground flex items-center gap-2'>
              <Icons.shieldCheck className='size-4 text-primary' />
              <span>Cấu Hình F0 Master Cho Sàn</span>
            </CardTitle>
            <CardDescription className='text-xs text-muted-foreground'>
              Gán tài khoản gốc nhận hoa hồng cao nhất (thường là sàn hoặc Super Master IB).
            </CardDescription>
          </CardHeader>

          <CardContent className='p-0 pt-2'>
            <form onSubmit={handleSetF0} className='space-y-4'>
              <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                <div className='space-y-1.5'>
                  <label
                    htmlFor='tenant-id-input'
                    className='text-xs font-bold text-muted-foreground uppercase'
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
                    className='w-full bg-muted/20 border border-border/50 rounded-xl px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary'
                  />
                </div>

                <div className='space-y-1.5'>
                  <label
                    htmlFor='f0-user-id-input'
                    className='text-xs font-bold text-muted-foreground uppercase'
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
                    className='w-full bg-muted/20 border border-border/50 rounded-xl px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary'
                  />
                </div>

                <div className='space-y-1.5'>
                  <label
                    htmlFor='rate-input'
                    className='text-xs font-bold text-muted-foreground uppercase'
                  >
                    Tỷ Lệ Hoa Hồng (Rate: 0.1 - 1.0)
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
                    className='w-full bg-muted/20 border border-border/50 rounded-xl px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary'
                  />
                </div>
              </div>

              <div className='pt-2 flex justify-end'>
                <Button
                  type='submit'
                  disabled={isSubmitting}
                  className='h-10 px-5 bg-primary hover:bg-primary/90 text-primary-foreground font-black text-xs gap-2 rounded-xl'
                >
                  {isSubmitting ? (
                    <Icons.spinner className='size-3.5 animate-spin' />
                  ) : (
                    <Icons.shieldCheck className='size-3.5' />
                  )}
                  <span>Xác Nhận Thiết Lập F0 Master</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
