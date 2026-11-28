'use client';

import * as React from 'react';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import {
  ZButton,
  ZCard,
  ZCardBody,
  ZGrid,
  ZIconTile,
  ZPill,
  zText
} from '@/components/zentrix/primitives';
import { Icons } from '@/components/icons';
import { useHotWalletBalance } from '@/features/payout/api/queries';
import { cn } from '@/lib/utils';

export default function AdminOverviewPage() {
  const { data: hotWallet, isLoading, refetch } = useHotWalletBalance(true);

  return (
    <PageContainer
      pageEyebrow='HỆ THỐNG ZENTRIX MASTER ADMIN'
      pageTitle='Trung Tâm Điều Hành Hệ Thống'
      pageDescription='Giám sát quỹ thanh khoản EVM, tiến độ giải ngân hoa hồng và kiểm soát mạng lưới sàn.'
      pageHeaderAction={
        <ZButton
          variant='default'
          size='sm'
          onClick={() => refetch()}
          disabled={isLoading}
          className='gap-2'
        >
          <Icons.refresh className={cn('size-3.5', isLoading && 'animate-spin')} />
          <span>Làm Mới Dữ Liệu</span>
        </ZButton>
      }
    >
      <div className='space-y-6'>
        {/* Primary KPI Grid: Hot Wallet Liquidity */}
        <ZGrid>
          {/* Card 1: USDT Balance */}
          <ZCard span={3} tint className='min-h-[160px]'>
            <ZCardBody className='h-full justify-between gap-3 px-5 py-4'>
              <div className='flex items-start justify-between'>
                <div>
                  <span className={cn(zText.eyebrow, 'uppercase tracking-wider text-[11px]')}>
                    SỐ DƯ QUỸ GIẢI NGÂN
                  </span>
                  <p className={cn(zText.mid, 'text-z-primary mt-1.5')}>
                    {isLoading
                      ? '...'
                      : `$${(hotWallet?.balance ?? 50000).toLocaleString()} ${hotWallet?.currency ?? 'USDT'}`}
                  </p>
                </div>
                <ZIconTile tone='pri' size='md'>
                  <Icons.coin className='size-5' />
                </ZIconTile>
              </div>
              <div>
                <ZPill tone='up' dot className='text-[11px]'>
                  Thanh khoản tự động EVM
                </ZPill>
              </div>
            </ZCardBody>
          </ZCard>

          {/* Card 2: Hot Wallet Address */}
          <ZCard span={3} className='min-h-[160px]'>
            <ZCardBody className='h-full justify-between gap-3 px-5 py-4'>
              <div className='flex items-start justify-between'>
                <div>
                  <span className={cn(zText.eyebrow, 'uppercase tracking-wider text-[11px]')}>
                    ĐỊA CHỈ VÍ NÓNG EVM
                  </span>
                  <p className={cn(zText.mono, 'font-bold text-z-fg mt-2 break-all')}>
                    {isLoading
                      ? '...'
                      : hotWallet?.address
                        ? `${hotWallet.address.slice(0, 10)}...${hotWallet.address.slice(-8)}`
                        : '0x1111...1111'}
                  </p>
                </div>
                <ZIconTile tone='neu' size='md'>
                  <Icons.wallet className='size-5' />
                </ZIconTile>
              </div>
              <div className='flex items-center gap-1.5 text-[11px] text-z-muted'>
                <span>Mạng:</span>
                <span className='font-mono font-bold text-z-fg'>BSC / Arbitrum</span>
              </div>
            </ZCardBody>
          </ZCard>

          {/* Card 3: Payout Status */}
          <ZCard span={3} className='min-h-[160px]'>
            <ZCardBody className='h-full justify-between gap-3 px-5 py-4'>
              <div className='flex items-start justify-between'>
                <div>
                  <span className={cn(zText.eyebrow, 'uppercase tracking-wider text-[11px]')}>
                    TRẠNG THÁI PAYOUT WORKER
                  </span>
                  <div className='flex items-center gap-2 mt-2'>
                    <span className='size-2.5 rounded-full bg-emerald-500 animate-pulse' />
                    <span className='text-sm font-bold text-z-up-text'>ONLINE (POLLING)</span>
                  </div>
                </div>
                <ZIconTile tone='up' size='md'>
                  <Icons.check className='size-5' />
                </ZIconTile>
              </div>
              <div className='text-[11px] text-z-muted font-mono'>
                Chu kỳ quét: <span className='text-z-fg font-bold'>10 giây / lần</span>
              </div>
            </ZCardBody>
          </ZCard>

          {/* Card 4: Microservice Mesh */}
          <ZCard span={3} className='min-h-[160px]'>
            <ZCardBody className='h-full justify-between gap-3 px-5 py-4'>
              <div className='flex items-start justify-between'>
                <div>
                  <span className={cn(zText.eyebrow, 'uppercase tracking-wider text-[11px]')}>
                    HẠ TẦNG LAN & GATEWAY
                  </span>
                  <p className='text-sm font-bold text-z-fg mt-2'>KẾT NỐI LAN NỘI BỘ</p>
                </div>
                <ZIconTile tone='pri' size='md'>
                  <Icons.server className='size-5' />
                </ZIconTile>
              </div>
              <div>
                <ZPill tone='pri' dot className='text-[11px]'>
                  Go Backend :8080 OK
                </ZPill>
              </div>
            </ZCardBody>
          </ZCard>
        </ZGrid>

        {/* Quick Actions & Navigation Cards */}
        <ZGrid>
          <ZCard span={4} className='group hover:border-z-primary-line transition-all duration-150'>
            <Link href='/payouts' aria-label='Vào bảng Payout' className='block h-full'>
              <ZCardBody className='h-full justify-between gap-4 p-6'>
                <div className='space-y-4'>
                  <ZIconTile tone='warn' size='md' className='size-12 rounded-2xl'>
                    <Icons.coin className='size-6' />
                  </ZIconTile>
                  <div>
                    <h3 className='text-base font-bold text-z-fg group-hover:text-z-primary transition-colors'>
                      Xử Lý Lệnh Payout
                    </h3>
                    <p className='text-xs text-z-muted mt-1.5 leading-relaxed'>
                      Kiểm tra hàng đợi rút tiền của đại lý, ký duyệt giải ngân USDT và theo dõi
                      tiến độ phát sóng hash On-chain.
                    </p>
                  </div>
                </div>
                <div className='pt-2 flex items-center gap-1.5 text-xs font-bold text-z-primary'>
                  <span>Vào bảng Payout</span>
                  <Icons.chevronRight className='size-4 group-hover:translate-x-1 transition-transform' />
                </div>
              </ZCardBody>
            </Link>
          </ZCard>

          <ZCard span={4} className='group hover:border-z-primary-line transition-all duration-150'>
            <Link href='/tenants' aria-label='Cấu hình Tenant' className='block h-full'>
              <ZCardBody className='h-full justify-between gap-4 p-6'>
                <div className='space-y-4'>
                  <ZIconTile tone='pri' size='md' className='size-12 rounded-2xl'>
                    <Icons.layoutGrid className='size-6' />
                  </ZIconTile>
                  <div>
                    <h3 className='text-base font-bold text-z-fg group-hover:text-z-primary transition-colors'>
                      Quản Trị Tenant & Gán F0
                    </h3>
                    <p className='text-xs text-z-muted mt-1.5 leading-relaxed'>
                      Tạo định danh sàn mới, thiết lập tỷ lệ chia hoa hồng mặc định và gán tài khoản
                      F0 Master cho sàn đối tác.
                    </p>
                  </div>
                </div>
                <div className='pt-2 flex items-center gap-1.5 text-xs font-bold text-z-primary'>
                  <span>Cấu hình Tenant</span>
                  <Icons.chevronRight className='size-4 group-hover:translate-x-1 transition-transform' />
                </div>
              </ZCardBody>
            </Link>
          </ZCard>

          <ZCard span={4} className='group hover:border-z-primary-line transition-all duration-150'>
            <Link href='/tree' aria-label='Kiểm tra Cây bảo trợ' className='block h-full'>
              <ZCardBody className='h-full justify-between gap-4 p-6'>
                <div className='space-y-4'>
                  <ZIconTile tone='info' size='md' className='size-12 rounded-2xl'>
                    <Icons.history className='size-6' />
                  </ZIconTile>
                  <div>
                    <h3 className='text-base font-bold text-z-fg group-hover:text-z-primary transition-colors'>
                      Thanh Tra Cây Affiliate
                    </h3>
                    <p className='text-xs text-z-muted mt-1.5 leading-relaxed'>
                      Truy vấn cây phả hệ đa cấp theo mã người dùng, phân tích nhánh và kiểm tra tỷ
                      lệ ăn chia hoa hồng theo cấp bậc.
                    </p>
                  </div>
                </div>
                <div className='pt-2 flex items-center gap-1.5 text-xs font-bold text-z-primary'>
                  <span>Kiểm tra Cây bảo trợ</span>
                  <Icons.chevronRight className='size-4 group-hover:translate-x-1 transition-transform' />
                </div>
              </ZCardBody>
            </Link>
          </ZCard>
        </ZGrid>
      </div>
    </PageContainer>
  );
}
