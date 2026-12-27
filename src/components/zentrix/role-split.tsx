import { ZKv } from '@/components/zentrix/primitives';
import { formatDecimal } from '@/lib/decimal';
import type { RoleShares } from '@/lib/role-shares';
import { cn } from '@/lib/utils';

const PARTS: { key: keyof RoleShares; label: string; color: string }[] = [
  { key: 'f0', label: 'F0 · tổng đại lý', color: 'bg-z-info' },
  { key: 'f1', label: 'F1 · đại lý', color: 'bg-z-primary' },
  { key: 'f2', label: 'F2 · trader', color: 'bg-z-warn' }
];

// Who gets an amount: one proportional bar and one line per role
export function RoleSplit({ shares }: { shares: RoleShares }) {
  return (
    <div>
      <div
        aria-hidden='true'
        className='bg-z-surface2 mb-1 flex h-1.5 overflow-hidden rounded-full'
      >
        {PARTS.map((p) => (
          <span
            key={p.key}
            className={p.color}
            style={{ flexGrow: Math.max(0, Number(shares[p.key])), flexBasis: 0 }}
          />
        ))}
      </div>
      {PARTS.map((p) => (
        <ZKv
          key={p.key}
          label={
            <span className='flex items-center gap-2'>
              <span aria-hidden='true' className={cn('size-2 shrink-0 rounded-full', p.color)} />
              {p.label}
            </span>
          }
          value={<span className='font-semibold'>{formatDecimal(shares[p.key])}</span>}
        />
      ))}
    </div>
  );
}
