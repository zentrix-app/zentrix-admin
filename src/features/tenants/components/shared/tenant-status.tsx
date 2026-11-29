import { ZHealth, ZPill } from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';
import { HEALTH_TONE, TENANT_STATUS_META } from '../../constants';

type StatusProps = Pick<TenantDto, 'status' | 'setupStep'>;

export function TenantStatusHealth({ status, setupStep }: StatusProps) {
  const meta = TENANT_STATUS_META[status];
  return <ZHealth level={meta.level}>{meta.label(setupStep)}</ZHealth>;
}

export function TenantStatusPill({ status, setupStep }: StatusProps) {
  const meta = TENANT_STATUS_META[status];
  return (
    <ZPill tone={HEALTH_TONE[meta.level]} dot>
      {meta.label(setupStep)}
    </ZPill>
  );
}
