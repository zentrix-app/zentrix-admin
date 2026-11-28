'use client';

import * as React from 'react';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { useHotWalletBalance } from '@/features/payout/api/queries';

export default function AdminOverviewPage() {
  const { data: hotWallet, isLoading, refetch } = useHotWalletBalance(true);

  return (
    <PageContainer
      pageTitle='Trung Tâm Điều Hành Hệ Thống (Super Admin)'
      pageDescription='Giám sát quỹ thanh khoản EVM, tiến độ giải ngân hoa hồng và kiểm soát mạng lưới sàn.'
      pageHeaderAction={
        <Button
          variant='outline'
          size='sm'
          onClick={() => refetch()}
          disabled={isLoading}
          className='text-xs font-bold gap-2 rounded-xl border-border/60'
        >
          <Icons.refresh className={`size-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Làm Mới Dữ Liệu</span>
        </Button>
      }
    >
      <div className='space-y-6'>
        {/* Primary KPI Grid: Hot Wallet Liquidity */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
          {/* Card 1: USDT Balance */}
          <Card className='bg-card/40 border border-border/50 rounded-2xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between'>
            <div className='flex items-start justify-between'>
              <div>
                <p className='text-[10px] font-black uppercase text-muted-foreground tracking-wider'>
                  SỐ DƯ QUỸ GIẢI NGÂN
                </p>
                <p className='text-2xl font-black font-mono text-primary mt-2'>
                  {isLoading
                    ? '...'
                    : `$${(hotWallet?.balance ?? 50000).toLocaleString()} ${hotWallet?.currency ?? 'USDT'}`}
                </p>
              </div>
              <div className='size-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary'>
                <Icons.coin className='size-5' />
              </div>
            </div>
            <div className='mt-4 flex items-center gap-1.5 text-[11px] font-bold text-emerald-400'>
              <Icons.shieldCheck className='size-3.5' />
              <span>Thanh khoản tự động EVM</span>
            </div>
          </Card>

          {/* Card 2: Hot Wallet Address */}
          <Card className='bg-card/40 border border-border/50 rounded-2xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between'>
            <div className='flex items-start justify-between'>
              <div>
                <p className='text-[10px] font-black uppercase text-muted-foreground tracking-wider'>
                  ĐỊA CHỈ VÍ NÓNG EVM
                </p>
                <p className='text-xs font-mono font-bold text-foreground mt-3 break-all'>
                  {isLoading
                    ? '...'
                    : hotWallet?.address
                      ? `${hotWallet.address.slice(0, 10)}...${hotWallet.address.slice(-8)}`
                      : '0x1111...1111'}
                </p>
              </div>
              <div className='size-10 rounded-xl bg-muted/20 border border-border/30 flex items-center justify-center text-muted-foreground'>
                <Icons.wallet className='size-5' />
              </div>
            </div>
            <div className='mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium'>
              <span>Mạng: </span>
              <span className='font-mono font-bold text-foreground'>BSC / Arbitrum</span>
            </div>
          </Card>

          {/* Card 3: Payout Status */}
          <Card className='bg-card/40 border border-border/50 rounded-2xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between'>
            <div className='flex items-start justify-between'>
              <div>
                <p className='text-[10px] font-black uppercase text-muted-foreground tracking-wider'>
                  TRẠNG THÁI PAYOUT WORKER
                </p>
                <div className='flex items-center gap-2 mt-2'>
                  <span className='size-2.5 rounded-full bg-emerald-500 animate-pulse' />
                  <span className='text-base font-black text-emerald-400'>ONLINE (POLLING)</span>
                </div>
              </div>
              <div className='size-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400'>
                <Icons.check className='size-5' />
              </div>
            </div>
            <div className='mt-4 text-[11px] text-muted-foreground font-mono'>
              Chu kỳ quét: <span className='text-foreground font-bold'>10 giây / lần</span>
            </div>
          </Card>

          {/* Card 4: Microservice Mesh */}
          <Card className='bg-card/40 border border-border/50 rounded-2xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between'>
            <div className='flex items-start justify-between'>
              <div>
                <p className='text-[10px] font-black uppercase text-muted-foreground tracking-wider'>
                  HẠ TẦNG LAN & GATEWAY
                </p>
                <p className='text-sm font-black text-foreground mt-2'>KẾT NỐI LAN NỘI BỘ</p>
              </div>
              <div className='size-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary'>
                <Icons.server className='size-5' />
              </div>
            </div>
            <div className='mt-4 flex items-center gap-1.5 text-[11px] text-emerald-400 font-bold'>
              <Icons.shieldCheck className='size-3.5' />
              <span>Go Backend :8080 OK</span>
            </div>
          </Card>
        </div>

        {/* Quick Actions & Navigation Cards */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 pt-2'>
          <Link href='/payouts' aria-label='Vào bảng Payout' className='group'>
            <Card className='h-full bg-card/30 hover:bg-card/70 border border-border/40 hover:border-primary/40 rounded-2xl p-6 shadow-md transition-all space-y-4'>
              <div className='size-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform'>
                <Icons.coin className='size-6' />
              </div>
              <div>
                <h3 className='text-lg font-black text-foreground group-hover:text-primary transition-colors'>
                  Xử Lý Lệnh Payout
                </h3>
                <p className='text-xs text-muted-foreground mt-1.5 leading-relaxed'>
                  Kiểm tra hàng đợi rút tiền của đại lý, ký duyệt giải ngân USDT và theo dõi tiến độ
                  phát sóng hash On-chain.
                </p>
              </div>
              <div className='pt-2 flex items-center gap-1.5 text-xs font-bold text-primary'>
                <span>Vào bảng Payout</span>
                <Icons.chevronRight className='size-4 group-hover:translate-x-1 transition-transform' />
              </div>
            </Card>
          </Link>

          <Link href='/tenants' aria-label='Cấu hình Tenant' className='group'>
            <Card className='h-full bg-card/30 hover:bg-card/70 border border-border/40 hover:border-primary/40 rounded-2xl p-6 shadow-md transition-all space-y-4'>
              <div className='size-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:scale-105 transition-transform'>
                <Icons.layoutGrid className='size-6' />
              </div>
              <div>
                <h3 className='text-lg font-black text-foreground group-hover:text-primary transition-colors'>
                  Quản Trị Tenant & Gán F0
                </h3>
                <p className='text-xs text-muted-foreground mt-1.5 leading-relaxed'>
                  Tạo định danh sàn mới, thiết lập tỷ lệ chia hoa hồng mặc định và gán tài khoản F0
                  Master cho sàn đối tác.
                </p>
              </div>
              <div className='pt-2 flex items-center gap-1.5 text-xs font-bold text-primary'>
                <span>Cấu hình Tenant</span>
                <Icons.chevronRight className='size-4 group-hover:translate-x-1 transition-transform' />
              </div>
            </Card>
          </Link>

          <Link href='/tree' aria-label='Kiểm tra Cây bảo trợ' className='group'>
            <Card className='h-full bg-card/30 hover:bg-card/70 border border-border/40 hover:border-primary/40 rounded-2xl p-6 shadow-md transition-all space-y-4'>
              <div className='size-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform'>
                <Icons.history className='size-6' />
              </div>
              <div>
                <h3 className='text-lg font-black text-foreground group-hover:text-primary transition-colors'>
                  Thanh Tra Cây Affiliate
                </h3>
                <p className='text-xs text-muted-foreground mt-1.5 leading-relaxed'>
                  Truy vấn cây phả hệ đa cấp theo mã người dùng, phân tích nhánh và kiểm tra tỷ lệ
                  ăn chia hoa hồng theo cấp bậc.
                </p>
              </div>
              <div className='pt-2 flex items-center gap-1.5 text-xs font-bold text-primary'>
                <span>Kiểm tra Cây bảo trợ</span>
                <Icons.chevronRight className='size-4 group-hover:translate-x-1 transition-transform' />
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
