import { ZAvatar, ZTenantMark } from '@/components/zentrix/primitives';
import { Dim, type DimOption } from '@/features/analytics/api/types';
import { cn } from '@/lib/utils';

const SIZE = {
  sm: 'size-5 rounded-md text-[10px]',
  lg: 'size-9 rounded-[10px] text-[15px]'
} as const;

// Tenant logo tile or agent initials; other dimensions have no icon
export function RowIcon({
  dim,
  option,
  size = 'sm'
}: {
  dim: Dim;
  option: DimOption;
  size?: keyof typeof SIZE;
}) {
  if (dim === Dim.TENANT) {
    return (
      <ZTenantMark
        initial={option.initials ?? option.label[0]}
        tone={option.tone}
        className={SIZE[size]}
      />
    );
  }
  if (dim === Dim.AGENT) {
    return (
      <ZAvatar
        aria-hidden='true'
        initials={option.initials ?? option.label[0]}
        tone={option.tone}
        className={cn(SIZE[size], 'font-bold')}
      />
    );
  }
  return null;
}

export const hasRowIcon = (dim: Dim): boolean => dim === Dim.TENANT || dim === Dim.AGENT;
