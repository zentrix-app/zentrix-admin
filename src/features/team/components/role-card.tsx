import { Icons } from '@/components/icons';
import { ZCard, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import {
  Access,
  ACCESS_LABEL,
  accessOf,
  CAPABILITY_ROWS,
  ROLE_LABEL,
  ROLE_ORDER
} from '../constants';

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
    <ZCard aria-label='Vai trò' className='overflow-hidden'>
      <Collapsible>
        <CollapsibleTrigger className='group hover:bg-z-hover focus-visible:outline-z-primary flex w-full cursor-pointer items-center justify-between gap-3 px-6 py-4 text-left text-[14px] font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 max-[760px]:px-4'>
          Xem quyền của từng vai trò
          <Icons.chevronDown
            className='text-z-muted size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180'
            aria-hidden='true'
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className='text-z-muted m-0 px-6 text-[12px] max-[760px]:px-4'>
            Quyền gắn cố định với vai trò. Tài khoản vận hành được giao từng sàn hoặc tất cả sàn;
            tài khoản của sàn chỉ thấy đúng sàn mình.
          </p>
          <ZTable wrapperClassName='mt-3 pb-2'>
            <thead>
              <tr>
                <ZTh>Việc được làm</ZTh>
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
        </CollapsibleContent>
      </Collapsible>
    </ZCard>
  );
}
