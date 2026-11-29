import { zText } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { placeholder } from '../utils/render-template';

// Canvas .pill.neu.mono, as a button
const CHIP_CLASS =
  'bg-z-neutral-soft text-z-text2 hover:text-z-fg inline-flex h-6 cursor-pointer items-center rounded-full border-0 px-2.5 font-semibold';

interface VariableChipsProps {
  variables: string[];
  onInsert: (token: string) => void;
}

// Clicking a chip inserts the placeholder at the body cursor
export function VariableChips({ variables, onInsert }: VariableChipsProps) {
  return (
    <div>
      <div className={zText.label}>Biến có thể dùng</div>
      <div className='flex flex-wrap gap-1.5'>
        {variables.map((name) => (
          <button
            key={name}
            type='button'
            title='Chèn vào nội dung'
            aria-label={`Chèn ${placeholder(name)} vào nội dung`}
            onClick={() => onInsert(placeholder(name))}
            className={cn(CHIP_CLASS, zText.mono, 'text-[11.5px]')}
          >
            {placeholder(name)}
          </button>
        ))}
      </div>
    </div>
  );
}
