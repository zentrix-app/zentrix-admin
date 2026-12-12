'use client';

import { ZSegmented } from '@/components/zentrix/primitives';
import { FlagOverride } from '../api/types';
import { DEFAULT_LABEL, OVERRIDE_LABEL } from '../constants';

interface OverrideControlProps {
  value: FlagOverride;
  onChange: (value: FlagOverride) => void;
  ariaLabel: string;
  defaultLabel?: string;
}

export function OverrideControl({
  value,
  onChange,
  ariaLabel,
  defaultLabel = DEFAULT_LABEL
}: OverrideControlProps) {
  return (
    <ZSegmented
      ariaLabel={ariaLabel}
      value={value}
      onValueChange={onChange}
      size='xs'
      options={[
        { value: FlagOverride.DEFAULT, label: defaultLabel },
        { value: FlagOverride.ON, label: OVERRIDE_LABEL[FlagOverride.ON] },
        { value: FlagOverride.OFF, label: OVERRIDE_LABEL[FlagOverride.OFF] }
      ]}
    />
  );
}
