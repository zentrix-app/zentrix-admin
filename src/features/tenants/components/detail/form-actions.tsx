import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';

interface FormActionsProps {
  // Anything to save; the button stays off otherwise
  dirty: boolean;
  busy: boolean;
  // Saving waits until a conflict is settled
  blocked?: boolean;
  onReset: () => void;
}

export function FormActions({ dirty, busy, blocked = false, onReset }: FormActionsProps) {
  return (
    <div className='mt-4 flex justify-end gap-2.5'>
      <ZButton onClick={onReset} disabled={!dirty || busy}>
        Bỏ thay đổi
      </ZButton>
      <ZButton type='submit' variant='primary' disabled={!dirty || busy || blocked}>
        {busy && <Icons.spinner className='size-4 animate-spin' />}
        Lưu
      </ZButton>
    </div>
  );
}
