'use client';

import { ZCard, ZHealth, ZPill, ZTable, ZTd, ZTh, zText } from '@/components/zentrix/primitives';
import { CardHeading } from '@/features/plans/components/card-heading';
import { HealthLevel } from '@/features/tenants/api/types';
import { cn } from '@/lib/utils';
import { FlagOverride, FlagType, type FeatureFlagDto } from '../api/types';
import { FLAG_TYPE_META } from '../constants';
import { flagEffective } from '../utils';
import { OverrideControl } from './override-control';

export interface TenantFlagRow {
  flag: FeatureFlagDto;
  defaultValue: boolean;
  // Text describing where the default comes from
  defaultLabel: string;
  override: FlagOverride;
}

interface TenantFlagTableProps {
  title: string;
  subtitle: string;
  rows: TenantFlagRow[];
  overrideDefaultLabel: string;
  onOverride: (key: string, value: FlagOverride) => void;
}

export function TenantFlagTable({
  title,
  subtitle,
  rows,
  overrideDefaultLabel,
  onOverride
}: TenantFlagTableProps) {
  return (
    <ZCard aria-label={title}>
      <CardHeading title={title} subtitle={subtitle} />
      <ZTable wrapperClassName='mt-3 pb-2'>
        <thead>
          <tr>
            <ZTh>Tính năng</ZTh>
            <ZTh>Mặc định</ZTh>
            <ZTh>Ghi đè cho sàn</ZTh>
            <ZTh>Kết quả</ZTh>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ flag, defaultValue, defaultLabel, override }) => {
            const on = flagEffective(override, defaultValue);
            return (
              <tr key={flag.key}>
                <ZTd>
                  <span className='block text-[13px] font-semibold'>{flag.name}</span>
                  <span className={cn(zText.mono, 'text-z-muted')}>{flag.key}</span>
                </ZTd>
                <ZTd>
                  <span className='flex items-center gap-2'>
                    <ZPill tone={defaultValue ? 'up' : 'neu'}>{defaultLabel}</ZPill>
                    {flag.type !== FlagType.PLAN && (
                      <span className='text-z-muted text-[12px]'>
                        {FLAG_TYPE_META[flag.type].label}
                      </span>
                    )}
                  </span>
                </ZTd>
                <ZTd>
                  <OverrideControl
                    value={override}
                    onChange={(v) => onOverride(flag.key, v)}
                    ariaLabel={`Ghi đè ${flag.name}`}
                    defaultLabel={overrideDefaultLabel}
                  />
                </ZTd>
                <ZTd>
                  <ZHealth level={on ? HealthLevel.OK : HealthLevel.NONE}>
                    {on ? 'Bật' : 'Tắt'}
                  </ZHealth>
                  {override !== FlagOverride.DEFAULT && (
                    <span className='text-z-muted ml-2 text-[11px]'>ghi đè</span>
                  )}
                </ZTd>
              </tr>
            );
          })}
        </tbody>
      </ZTable>
    </ZCard>
  );
}
