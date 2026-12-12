import { Icons } from '@/components/icons';
import { ZCard, ZCardBody } from '@/components/zentrix/primitives';

// Placeholder while a client-side tab panel resolves its queries
export function PanelLoading({ label }: { label: string }) {
  return (
    <ZCard aria-busy='true'>
      <ZCardBody className='text-z-muted flex-row items-center justify-center gap-2 py-12 text-[13px]'>
        <Icons.spinner className='size-4 animate-spin' aria-hidden='true' />
        {label}
      </ZCardBody>
    </ZCard>
  );
}
