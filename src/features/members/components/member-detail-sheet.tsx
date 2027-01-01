'use client';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZAvatar, ZButton, ZKv, ZPill, zText } from '@/components/zentrix/primitives';
import { tradesHref } from '@/features/trades/constants';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { MemberStatus, type MemberDto } from '../api/types';
import {
  EMPTY_CELL,
  MEMBER_LEVEL_TONE,
  PERIOD_LABEL,
  formatDate,
  memberStates,
  uplineLabel
} from '../constants';
import { MemberCommission } from './member-commission';
import { MemberStatusAction } from './member-status-action';
import { MemberWalletPanel } from './member-wallet-panel';

interface MemberDetailSheetProps {
  member: MemberDto | null;
  tenantName?: string;
  onClose: () => void;
}

export function MemberDetailSheet({ member, tenantName, onClose }: MemberDetailSheetProps) {
  return (
    <Sheet open={!!member} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className='bg-z-surface border-z-line text-z-fg shadow-z-pop w-full overflow-y-auto p-5 sm:max-w-md'>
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
                  {member.email ?? 'Có email sau khi đăng nhập lần đầu'}
                </SheetDescription>
              </div>
            </SheetHeader>
            <div className='text-[13px]'>
              <ZKv label='Sàn' value={tenantName ?? member.tenantCode} />
              <ZKv
                label='Trạng thái'
                value={
                  <span className='flex flex-wrap justify-end gap-1.5'>
                    {memberStates(member).map((state) => (
                      <ZPill key={state.label} tone={state.tone} dot>
                        {state.label}
                      </ZPill>
                    ))}
                  </span>
                }
              />
              {member.status === MemberStatus.SUSPENDED && member.statusReason && (
                <ZKv
                  label='Lý do'
                  value={<span className='block text-right'>{member.statusReason}</span>}
                />
              )}
              <ZKv label='Cấp trên' value={uplineLabel(member)} />
              <ZKv
                label='Mã khách bên sàn'
                value={
                  <span className={cn(zText.mono, 'break-all')}>
                    {member.clientId ?? EMPTY_CELL}
                  </span>
                }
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
              <MemberCommission commission={member.commission} />
              <ZKv
                label='Lệnh gần nhất'
                value={member.lastTradeAt ? formatDate(member.lastTradeAt) : EMPTY_CELL}
              />
              <ZKv label='Vào cây' value={formatDate(member.joinedAt)} />
            </div>
            {member.trades > 0 && (
              <ZButton asChild size='sm' className='shrink-0 self-start'>
                <Link href={tradesHref(member.email ?? member.name)}>
                  <Icons.trendingUp /> Xem lệnh giao dịch
                </Link>
              </ZButton>
            )}
            <MemberStatusAction key={`status-${member.id}`} member={member} />
            <MemberWalletPanel key={`wallet-${member.id}`} member={member} />
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
