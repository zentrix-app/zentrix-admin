import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { SettlementMode } from '../api/types';
import { SETTLEMENT_MODE_META } from '../constants';

interface SettlementModeFieldProps {
  value: SettlementMode;
  onChange: (mode: SettlementMode) => void;
  // Without a treasury address there is no money to read, so nothing to release by itself
  realtimeAvailable: boolean;
}

export function SettlementModeField(props: SettlementModeFieldProps) {
  const { value, onChange, realtimeAvailable } = props;
  return (
    <div>
      <span id='settlement-mode-label' className={zText.label}>
        Cách đối soát
      </span>
      <RadioGroup
        aria-labelledby='settlement-mode-label'
        value={value}
        onValueChange={(mode) => onChange(mode as SettlementMode)}
        className='gap-1'
      >
        {Object.values(SettlementMode).map((mode) => {
          const meta = SETTLEMENT_MODE_META[mode];
          const id = `settlement-mode-${mode}`;
          const disabled = mode === SettlementMode.REALTIME && !realtimeAvailable;
          return (
            <label
              key={mode}
              htmlFor={id}
              className={cn(
                'flex min-h-11 items-start gap-2.5 rounded-xl border border-transparent px-3 py-2',
                disabled ? 'cursor-not-allowed opacity-60' : 'hover:bg-z-hover cursor-pointer',
                mode === value && 'border-z-line bg-z-sunken'
              )}
            >
              <RadioGroupItem id={id} value={mode} disabled={disabled} className='mt-0.5' />
              <span className='min-w-0'>
                <span className='block text-[13px] font-semibold'>{meta.label}</span>
                <span
                  className={cn(
                    'block text-[12px]',
                    mode === SettlementMode.REALTIME ? 'text-z-warn-text' : 'text-z-muted'
                  )}
                >
                  {meta.description}
                </span>
              </span>
            </label>
          );
        })}
      </RadioGroup>
    </div>
  );
}
