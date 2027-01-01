import * as React from 'react';
import { toast } from 'sonner';
import { apiErrorMessage } from '@/lib/api-error';
import { useRotateWebhookSecret } from '../api/admin-queries';

// Creates a key and keeps it until it is cleared; the backend never returns it again
export function useNewWebhookSecret(tenantId: string) {
  const [secret, setSecret] = React.useState<string | null>(null);
  const rotate = useRotateWebhookSecret(tenantId);
  const generate = async () => {
    try {
      const { webhook_secret } = await rotate.mutateAsync();
      if (webhook_secret) setSecret(webhook_secret);
      else toast.error('Máy chủ không trả về khóa, hãy tạo lại');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Không tạo được khóa'));
    }
  };
  return { secret, generate, busy: rotate.isPending, clear: () => setSecret(null) };
}
