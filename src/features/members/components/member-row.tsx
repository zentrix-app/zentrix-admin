import { ZAvatar, ZPill, ZTd, ZTenantMark } from '@/components/zentrix/primitives';
import { TenantDto } from '@/features/tenants/api/types';
import { formatAmount } from '@/lib/format-number';
import { MemberStatus, type MemberDto } from '../api/types';
import {
  EMPTY_CELL,
  MEMBER_LEVEL_TONE,
  PERIOD_LABEL,
  formatDate,
  memberStates
} from '../constants';

interface MemberRowProps {
  member: MemberDto;
  showTenant: boolean;
  tenant?: TenantDto;
  onView: (member: MemberDto) => void;
}

export function MemberRow({ member, showTenant, tenant, onView }: MemberRowProps) {
  return (
    <tr onClick={() => onView(member)} className='cursor-pointer'>
      <ZTd slot='title'>
        {/* Keyboard way in; its click reaches the row */}
        <button
          type='button'
          aria-haspopup='dialog'
          className='flex cursor-pointer items-center gap-2.5 text-left'
        >
          <ZAvatar size='sm' initials={member.initials} tone={member.avatarTone} />
          <span className='font-semibold'>{member.name}</span>
        </button>
      </ZTd>
      {showTenant && (
        <ZTd slot='start'>
          <span className='text-z-text2 flex items-center gap-2 text-[12px]'>
            {tenant && <ZTenantMark initial={tenant.initial} tone={tenant.markTone} />}
            {tenant?.name ?? member.tenantCode}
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
    </tr>
  );
}
