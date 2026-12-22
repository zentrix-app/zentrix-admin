'use client';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { ZAvatar, ZKv, ZPill, zText } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { MemberDto } from '../api/types';
import {
  EMPTY_CELL,
  MEMBER_LEVEL_TONE,
  MEMBER_STATUS_META,
  PERIOD_LABEL,
  formatDate
} from '../constants';

interface MemberDetailSheetProps {
  member: MemberDto | null;
  tenantName?: string;
  onClose: () => void;
}

export function MemberDetailSheet({ member, tenantName, onClose }: MemberDetailSheetProps) {
  return (
    <Sheet open={!!member} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className='bg-z-surface border-z-line text-z-fg shadow-z-pop w-full p-5 sm:max-w-md'>
        {member && (
          <>
            <SheetHeader className='flex-row items-center gap-3 pt-0 pr-8'>
              <ZAvatar initials={member.initials} tone={member.avatarTone} />
              <div className='min-w-0 flex-1'>
                <SheetTitle className='text-z-fg flex flex-wrap items-center gap-2 text-base'>
                  {member.name}
                  <ZPill tone={MEMBER_LEVEL_TONE[member.level]}>{member.level}</ZPill>
                </SheetTitle>
                <SheetDescription className='text-z-muted truncate text-[12px]'>
                  {member.email}
                </SheetDescription>
              </div>
            </SheetHeader>
            <div className='text-[13px]'>
              <ZKv label='Sàn' value={tenantName ?? member.tenantCode} />
              <ZKv
                label='Trạng thái'
                value={
                  <ZPill tone={MEMBER_STATUS_META[member.status].tone} dot>
                    {MEMBER_STATUS_META[member.status].label}
                  </ZPill>
                }
              />
              <ZKv label='Cấp trên' value={member.uplineName ?? EMPTY_CELL} />
              <ZKv
                label='Mã giới thiệu'
                value={<span className={zText.mono}>{member.referralCode ?? EMPTY_CELL}</span>}
              />
              <ZKv
                label='Tài khoản MT'
                value={
                  <span className={cn(zText.mono, 'font-medium')}>
                    {member.mtAccounts.join(', ') || EMPTY_CELL}
                  </span>
                }
              />
              <ZKv label={`Lot ${PERIOD_LABEL}`} value={formatAmount(member.monthLots)} />
              <ZKv
                label='Tổng lot · lệnh'
                value={`${formatAmount(member.totalLots)} · ${member.trades} lệnh`}
              />
              <ZKv label='Hoa hồng đã nhận' value={`${formatAmount(member.commissionUsd)} USD`} />
              <ZKv
                label='Số dư khả dụng'
                value={
                  <span
                    className={cn(member.availableBalance < 0 && 'text-z-down-text font-semibold')}
                  >
                    {formatAmount(member.availableBalance)} USD
                  </span>
                }
              />
              <ZKv label='Đang chờ' value={`${formatAmount(member.pendingBalance)} USD`} />
              <ZKv label='Đã rút' value={`${formatAmount(member.totalWithdrawn)} USDT`} />
              <ZKv
                label='Lệnh gần nhất'
                value={
                  member.lastTradeAt ? formatDate(member.lastTradeAt.slice(0, 10)) : EMPTY_CELL
                }
              />
              <ZKv label='Vào cây' value={formatDate(member.joinedAt)} />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
