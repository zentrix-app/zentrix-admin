import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

interface SearchFieldProps {
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  placeholder: string;
  className?: string;
}

// Canvas `.search`: 40px field with a leading search icon
export function SearchField({
  value,
  onValueChange,
  label,
  placeholder,
  className
}: SearchFieldProps) {
  return (
    <div className={cn('relative min-w-0', className)}>
      <Icons.zSearch
        size={16}
        className='text-z-muted pointer-events-none absolute top-1/2 left-[13px] -translate-y-1/2'
      />
      <input
        type='search'
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        aria-label={label}
        placeholder={placeholder}
        className='border-z-line bg-z-surface text-z-fg placeholder:text-z-ph focus-visible:outline-z-primary h-10 w-full rounded-xl border pr-3.5 pl-10 text-sm focus-visible:outline-2'
      />
    </div>
  );
}
