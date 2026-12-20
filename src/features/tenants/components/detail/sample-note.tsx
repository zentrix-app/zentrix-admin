import { Icons } from '@/components/icons';

// Muted marker for values still coming from design sample data
export function SampleNote({ children = 'Dữ liệu mẫu' }: { children?: React.ReactNode }) {
  return (
    <p className='text-z-muted m-0 flex items-center gap-1.5 text-[11px]'>
      <Icons.info size={12} className='shrink-0' aria-hidden='true' />
      {children}
    </p>
  );
}
