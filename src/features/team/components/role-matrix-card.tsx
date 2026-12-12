'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { RolePermissionMatrix } from '../api/types';
import {
  EMPTY_CELL,
  PERMISSION_LABEL,
  PERMISSION_ORDER,
  ROLE_LABEL,
  ROLE_ORDER,
  SAMPLE_MESSAGES
} from '../constants';
import { SectionHeading } from './section-heading';

// Canvas .chk.y tick
function Granted() {
  return (
    <span className='bg-z-up-soft text-z-up mx-auto inline-flex size-5 items-center justify-center rounded-md'>
      <Icons.check className='size-3' strokeWidth={2.5} aria-hidden='true' />
      <span className='sr-only'>Có quyền</span>
    </span>
  );
}

function Denied() {
  return (
    <span className='text-z-muted'>
      <span aria-hidden='true'>{EMPTY_CELL}</span>
      <span className='sr-only'>Không có quyền</span>
    </span>
  );
}

export function RoleMatrixCard({ matrix }: { matrix: RolePermissionMatrix }) {
  return (
    <ZCard aria-label='Vai trò'>
      <SectionHeading
        title='Vai trò & quyền'
        subtitle='Giao quyền theo vai trò, giới hạn theo sàn'
        action={
          <ZButton size='sm' onClick={() => toast.info(SAMPLE_MESSAGES.newRole)}>
            <Icons.add aria-hidden='true' /> Vai trò mới
          </ZButton>
        }
      />
      <ZTable wrapperClassName='mt-3'>
        <thead>
          <tr>
            <ZTh>Quyền</ZTh>
            {ROLE_ORDER.map((role) => (
              <ZTh key={role} className='text-center'>
                {ROLE_LABEL[role]}
              </ZTh>
            ))}
          </tr>
        </thead>
        <tbody>
          {PERMISSION_ORDER.map((perm) => (
            <tr key={perm}>
              <ZTd className='text-[12px]'>{PERMISSION_LABEL[perm]}</ZTd>
              {ROLE_ORDER.map((role) => (
                <ZTd key={role} className='text-center'>
                  {matrix[role].has(perm) ? <Granted /> : <Denied />}
                </ZTd>
              ))}
            </tr>
          ))}
        </tbody>
      </ZTable>
    </ZCard>
  );
}
