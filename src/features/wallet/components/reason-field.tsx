import { zFieldClass, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

// Backend reason columns are VARCHAR(500)
export const REASON_MAX = 500;
const REASON_MIN = 3;

export const reasonValid = (value: string) => value.trim().length >= REASON_MIN;

interface ReasonFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  disabled?: boolean;
}

// Free-text reason stored in the audit log
export function ReasonField({
  id,
  value,
  onChange,
  onBlur,
  placeholder,
  disabled
}: ReasonFieldProps) {
  return (
    <div>
      <label htmlFor={id} className={zText.label}>
        Lý do (bắt buộc)
      </label>
      <textarea
        id={id}
        rows={3}
        maxLength={REASON_MAX}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(zFieldClass, 'h-auto resize-y py-2.5 text-[13px]')}
      />
    </div>
  );
}
