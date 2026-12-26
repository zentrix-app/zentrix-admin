import { Icons } from '@/components/icons';
import { ZNote } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { VaultWarningLevel, type VaultWarning } from '../lib/warnings';

const LEVEL_CLASS: Record<VaultWarningLevel, string> = {
  [VaultWarningLevel.CRITICAL]: 'border-z-down-soft bg-z-down-soft text-z-down-text font-semibold',
  [VaultWarningLevel.WARN]: 'border-z-warn-soft bg-z-warn-soft text-z-warn-text'
};

export function VaultWarnings({ warnings }: { warnings: VaultWarning[] }) {
  if (warnings.length === 0) return null;
  return (
    <div className='flex flex-col gap-2' role='alert'>
      {warnings.map((w) => (
        <ZNote key={w.key} className={cn('items-center', LEVEL_CLASS[w.level])}>
          <Icons.alertCircle className='size-4 shrink-0' />
          <span className='flex-1'>{w.message}</span>
        </ZNote>
      ))}
    </div>
  );
}
