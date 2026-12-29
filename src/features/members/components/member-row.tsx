import {
  ZAvatar,
  ZButton,
  ZPill,
  ZTd,
  ZTenantMark,
  zCardHit
} from '@/components/zentrix/primitives';
import { TenantDto } from '@/features/tenants/api/types';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { MemberStatus, type MemberDto } from '../api/types';
import {
  EMPTY_CELL,
  MEMBER_LEVEL_TONE,
  NOT_SIGNED_IN_META,
  PERIOD_LABEL,
  formatDate,
  memberStates
} from '../constants';

interface MemberRowProps {
  member: MemberDto;
  // Shown only when every tenant is in scope
  tenant?: TenantDto;
  onView: (member: MemberDto) => void;
}

export function MemberRow({ member, tenant, onView }: MemberRowProps) {
  return (
    <tr>
      <ZTd slot='title'>
        {/* On phones the whole card opens the member, so the last column is left out */}
        <button
          type='button'
          onClick={() => onView(member)}
          className={cn('flex cursor-pointer items-center gap-2.5 text-left', zCardHit)}
        >
          <ZAvatar size='sm' initials={member.initials} tone={member.avatarTone} />
          <span className='font-semibold'>{member.name}</span>
        </button>
      </ZTd>
      {tenant && (
        <ZTd slot='start'>
          <span className='text-z-text2 flex items-center gap-2 text-[12px]'>
            <ZTenantMark initial={tenant.initial} tone={tenant.markTone} />
            {tenant.name}
          </span>
        </ZTd>
      )}
      <ZTd slot='end'>
        <ZPill tone={MEMBER_LEVEL_TONE[member.level]}>{member.level}</ZPill>
      </ZTd>
      <ZTd slot='start' label='Cấp trên' className='text-z-text2 text-[12px]'>
        {member.uplineName ?? EMPTY_CELL}
      </ZTd>
      <ZTd slot='end' label={`Lot ${PERIOD_LABEL}`} align='right'>
        {formatAmount(member.monthLots)}
      </ZTd>
      <ZTd slot='hidden' className='num text-z-muted'>
        {formatDate(member.joinedAt)}
      </ZTd>
      <ZTd slot='value'>
        <span className='flex flex-wrap gap-1.5 max-[760px]:flex-col max-[760px]:items-end'>
          <span
            className='flex flex-wrap gap-1.5'
            title={member.status === MemberStatus.SUSPENDED ? member.statusReason : undefined}
          >
            {memberStates(member).map((state) =>
              // Plain text: a pill of this width would push the table past its card
              state === NOT_SIGNED_IN_META ? (
                <span key={state.label} className='text-z-muted text-[12px]'>
                  {state.label}
                </span>
              ) : (
                <ZPill key={state.label} tone={state.tone} dot>
                  {state.label}
                </ZPill>
              )
            )}
          </span>
          {member.walletFrozen && (
            <span title={member.frozenReason}>
              <ZPill tone='down'>Ví bị khóa</ZPill>
            </span>
          )}
        </span>
      </ZTd>
      <ZTd slot='hidden' align='right'>
        <ZButton size='sm' onClick={() => onView(member)} aria-label={`Xem ${member.name}`}>
          Xem
        </ZButton>
      </ZTd>
    </tr>
  );
}
