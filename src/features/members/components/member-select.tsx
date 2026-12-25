import { zFieldClass, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

interface SelectOption {
  value: string;
  label: string;
}

interface MemberSelectProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
}

// Native select: the list can hold hundreds of people and works with type-ahead on phones
export function MemberSelect({
  id,
  label,
  placeholder,
  value,
  onChange,
  options
}: MemberSelectProps) {
  return (
    <div className='min-w-0'>
      <label htmlFor={id} className={zText.label}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={!options.length}
        className={cn(zFieldClass, 'text-[13px]')}
      >
        <option value=''>{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
