'use client';

import * as React from 'react';
import { toast } from 'sonner';
import {
  ZAvatar,
  ZButton,
  ZCard,
  ZHealth,
  ZPill,
  ZTable,
  ZTd,
  ZTh
} from '@/components/zentrix/primitives';
import { ZSwitch } from '@/components/zentrix/z-switch';
import { HealthLevel } from '@/features/tenants/api/types';
import { useTeamSettings } from '../api/queries';
import { TeamMemberDto } from '../api/types';
import {
  ALL_TENANTS_LABEL,
  EMPTY_CELL,
  ROLE_LABEL,
  ROLE_TONE,
  SAMPLE_MESSAGES,
  UNNAMED_MEMBER
} from '../constants';
import { useTenantNames } from '../hooks/use-tenant-names';
import { SectionHeading } from './section-heading';

const REQUIRE_2FA_ID = 'team-require-2fa';
const COLUMNS = ['Người', 'Vai trò', 'Phạm vi sàn', 'Bảo mật', 'Hoạt động'] as const;

export function TeamMembersCard({ members }: { members: TeamMemberDto[] }) {
  const tenantNames = useTenantNames();
  const { data: settings } = useTeamSettings();
  // Local draft until a settings endpoint exists
  const [require2fa, setRequire2fa] = React.useState<boolean | null>(null);
  const checked = require2fa ?? settings?.requireTwoFactor ?? false;

  const toggle2fa = (next: boolean) => {
    setRequire2fa(next);
    toast.info(SAMPLE_MESSAGES.require2fa);
  };

  const scopeLabel = (codes: string[]) =>
    codes.length ? codes.map((c) => tenantNames.get(c) ?? c).join(', ') : ALL_TENANTS_LABEL;

  return (
    <ZCard aria-label='Thành viên'>
      <SectionHeading
        title='Thành viên'
        action={
          <label htmlFor={REQUIRE_2FA_ID} className='flex items-center gap-2.5 text-[12px]'>
            <ZSwitch id={REQUIRE_2FA_ID} checked={checked} onCheckedChange={toggle2fa} />
            Bắt buộc 2FA cho mọi người
          </label>
        }
      />
      <ZTable wrapperClassName='mt-3'>
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <ZTh key={col}>{col}</ZTh>
            ))}
            <ZTh align='right'>
              <span className='sr-only'>Thao tác</span>
            </ZTh>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => (
            <tr key={m.id}>
              <ZTd>
                <span className='flex items-center gap-3'>
                  <ZAvatar initials={m.initials} tone={m.avatarTone} size='sm' />
                  <span>
                    <span className='block font-semibold'>
                      {m.name ?? <span className='text-z-muted'>{UNNAMED_MEMBER}</span>}
                    </span>
                    <span className='text-z-muted text-[11px]'>{m.email}</span>
                  </span>
                </span>
              </ZTd>
              <ZTd>
                <ZPill tone={ROLE_TONE[m.role]}>{ROLE_LABEL[m.role]}</ZPill>
              </ZTd>
              <ZTd className='text-z-text2 text-[12px]'>{scopeLabel(m.tenantCodes)}</ZTd>
              <ZTd>
                {m.twoFactorEnabled ? (
                  <ZHealth level={HealthLevel.OK}>2FA bật</ZHealth>
                ) : (
                  <span className='text-z-muted text-[11px]'>{EMPTY_CELL}</span>
                )}
              </ZTd>
              <ZTd className='text-z-muted text-[11px]'>{m.lastActiveLabel}</ZTd>
              <ZTd align='right'>
                <ZButton
                  size='sm'
                  aria-label={`Sửa ${m.email}`}
                  onClick={() => toast.info(SAMPLE_MESSAGES.editMember)}
                >
                  Sửa
                </ZButton>
              </ZTd>
            </tr>
          ))}
        </tbody>
      </ZTable>
    </ZCard>
  );
}
