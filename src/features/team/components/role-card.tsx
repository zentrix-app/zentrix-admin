import { Icons } from '@/components/icons';
import { ZCard, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { AdminRole } from '../api/types';
import { ACCESS_LABEL, Access, CAPABILITIES, ROLE_LABEL } from '../constants';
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
        title='Hai vai trò và quyền của từng vai trò'
        subtitle='Quyền gắn cố định với vai trò. Riêng tài khoản vận hành được giao từng sàn hoặc tất cả sàn.'
      />
      <ZTable wrapperClassName='mt-3 pb-2'>
        <thead>
          <tr>
            <ZTh>Việc được làm</ZTh>
            <ZTh>{ROLE_LABEL[AdminRole.SUPER_ADMIN]}</ZTh>
            <ZTh>{ROLE_LABEL[AdminRole.OPERATOR]}</ZTh>
          </tr>
        </thead>
        <tbody>
          {CAPABILITIES.map((c) => (
            <tr key={c.label}>
              <ZTd className='text-[12px] whitespace-normal'>{c.label}</ZTd>
              <ZTd>
                <AccessCell access={Access.FULL} />
              </ZTd>
              <ZTd>
                <AccessCell access={c.operator} />
              </ZTd>
            </tr>
          ))}
        </tbody>
      </ZTable>
    </ZCard>
  );
}
