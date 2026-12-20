import { zFieldClass, zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

interface CodeConfirmInputProps {
  id: string;
  code: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

export const codeMatches = (value: string, code: string) => value.trim().toUpperCase() === code;

// Type-the-code guard before an irreversible money action
export function CodeConfirmInput({ id, code, value, onChange, onBlur }: CodeConfirmInputProps) {
  const matched = codeMatches(value, code);
  return (
    <div>
      <label htmlFor={id} className={zText.label}>
        Gõ <span className='font-mono'>{code}</span> để xác nhận
      </label>
      <input
        id={id}
        autoComplete='off'
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={code}
        aria-invalid={value.length > 0 && !matched}
        className={cn(zFieldClass, 'font-mono', matched && 'border-z-up')}
      />
    </div>
  );
}
