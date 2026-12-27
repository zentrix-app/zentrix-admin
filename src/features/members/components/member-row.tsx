import { ZAvatar, ZButton, ZPill, ZTd, ZTenantMark } from '@/components/zentrix/primitives';
import { TenantDto } from '@/features/tenants/api/types';
import { formatAmount } from '@/lib/format-number';
import { MemberStatus, type MemberDto } from '../api/types';
import { EMPTY_CELL, MEMBER_LEVEL_TONE, formatDate, memberStates } from '../constants';

interface MemberRowProps {
  member: MemberDto;
  // Shown only when every tenant is in scope
  tenant?: TenantDto;
  onView: (member: MemberDto) => void;
}

export function MemberRow({ member, tenant, onView }: MemberRowProps) {
  return (
    <tr>
      <ZTd>
        <span className='flex items-center gap-2.5'>
          <ZAvatar size='sm' initials={member.initials} tone={member.avatarTone} />
          <span className='font-semibold'>{member.name}</span>
        </span>
      </ZTd>
      {tenant && (
        <ZTd>
          <span className='text-z-text2 flex items-center gap-2 text-[12px]'>
            <ZTenantMark initial={tenant.initial} tone={tenant.markTone} />
            {tenant.name}
          </span>
        </ZTd>
      )}
      <ZTd>
        <ZPill tone={MEMBER_LEVEL_TONE[member.level]}>{member.level}</ZPill>
      </ZTd>
      <ZTd className='text-z-text2 text-[12px]'>{member.uplineName ?? EMPTY_CELL}</ZTd>
      <ZTd align='right'>{formatAmount(member.monthLots)}</ZTd>
      <ZTd className='num text-z-muted'>{formatDate(member.joinedAt)}</ZTd>
      <ZTd>
        <span className='flex flex-wrap gap-1.5'>
          <span
            className='flex flex-wrap gap-1.5'
            title={member.status === MemberStatus.SUSPENDED ? member.statusReason : undefined}
          >
            {memberStates(member).map((state) => (
              <ZPill key={state.label} tone={state.tone} dot>
                {state.label}
              </ZPill>
            ))}
          </span>
          {member.walletFrozen && (
            <span title={member.frozenReason}>
              <ZPill tone='down'>Ví bị khóa</ZPill>
            </span>
          )}
        </span>
      </ZTd>
      <ZTd align='right'>
        <ZButton size='sm' onClick={() => onView(member)} aria-label={`Xem ${member.name}`}>
          Xem
        </ZButton>
      </ZTd>
    </tr>
  );
}
