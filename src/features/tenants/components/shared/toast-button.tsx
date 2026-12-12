'use client';

import { toast } from 'sonner';
import { ZButton, type ZButtonProps } from '@/components/zentrix/primitives';
import { SAMPLE_SUFFIX } from '../../constants';

interface ToastButtonProps extends Omit<ZButtonProps, 'onClick' | 'asChild'> {
  message: string;
}

// Placeholder action: confirms the intent with a toast until the endpoint exists
export function ToastButton({ message, ...props }: ToastButtonProps) {
  return <ZButton onClick={() => toast.info(message, { description: SAMPLE_SUFFIX })} {...props} />;
}
