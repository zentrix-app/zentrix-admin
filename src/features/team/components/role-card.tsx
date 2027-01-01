import { Icons } from '@/components/icons';
import { ZCard, ZTable, ZTd, ZTh, zTextCol } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import {
  Access,
  ACCESS_LABEL,
  accessOf,
  CAPABILITY_ROWS,
  ROLE_LABEL,
  ROLE_ORDER
} from '../constants';
import { SectionHeading } from './section-heading';

function AccessCell({ access }: { access: Access }) {
  const allowed = access !== Access.NONE;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[12px]',
        allowed ? 'text-z-fg' : 'text-z-muted'
      )}
    >
      {allowed && <Icons.check className='text-z-up size-3.5' aria-hidden='true' />}
      {ACCESS_LABEL[access]}
    </span>
  );
}

// What each backend role can really do; roles are fixed, so there is nothing to edit here
export function RoleCard() {
  return (
    <ZCard aria-label='Vai trò'>
      <SectionHeading
        title='Ba vai trò và quyền của từng vai trò'
        subtitle='Quyền gắn cố định với vai trò. Tài khoản vận hành được giao từng sàn hoặc tất cả sàn; tài khoản của sàn chỉ thấy đúng sàn mình.'
      />
      <ZTable wrapperClassName='mt-3 pb-2'>
        <thead>
          <tr>
            <ZTh className={zTextCol}>Việc được làm</ZTh>
            {ROLE_ORDER.map((role) => (
              <ZTh key={role}>{ROLE_LABEL[role]}</ZTh>
            ))}
          </tr>
        </thead>
        <tbody>
          {CAPABILITY_ROWS.map((c) => (
            <tr key={c.label}>
              <ZTd className='text-[12px] whitespace-normal'>{c.label}</ZTd>
              {ROLE_ORDER.map((role) => (
                <ZTd key={role}>
                  <AccessCell access={accessOf(role, c.capability)} />
                </ZTd>
              ))}
            </tr>
          ))}
        </tbody>
      </ZTable>
    </ZCard>
  );
}
