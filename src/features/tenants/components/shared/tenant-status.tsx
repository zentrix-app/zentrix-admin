import { ZHealth, ZPill } from '@/components/zentrix/primitives';
import type { TenantDto } from '../../api/types';
import { HEALTH_TONE, TENANT_STATUS_META } from '../../constants';

type StatusProps = Pick<TenantDto, 'status'>;

export function TenantStatusHealth({ status }: StatusProps) {
  const meta = TENANT_STATUS_META[status];
  return <ZHealth level={meta.level}>{meta.label}</ZHealth>;
}

export function TenantStatusPill({ status }: StatusProps) {
  const meta = TENANT_STATUS_META[status];
  return (
    <ZPill tone={HEALTH_TONE[meta.level]} dot>
      {meta.label}
    </ZPill>
  );
}
