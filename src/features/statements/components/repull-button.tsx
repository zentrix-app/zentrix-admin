'use client';

import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZButton, type ZButtonProps } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { usePullStatement } from '../api/queries';
import { pullErrorText } from '../lib/error-text';
import { formatShortDate } from '../lib/format';
import { toastStatementResult } from '../lib/toast-result';

interface RepullButtonProps extends Omit<ZButtonProps, 'onClick' | 'asChild'> {
  brokerCode: string;
  // Statement business day, YYYY-MM-DD
  date: string;
}

// Triggers a real broker-svc pull for one day and toasts the outcome
export function RepullButton({
  brokerCode,
  date,
  disabled,
  children,
  ...props
}: RepullButtonProps) {
  const { admin, can } = useCurrentAdmin();
  const pull = usePullStatement();
  const day = formatShortDate(date);

  const handleClick = () =>
    pull.mutate(
      { brokerCode, date },
      {
        onSuccess: (result) => toastStatementResult(result, `Đã kéo lại sao kê ${day}`),
        onError: (err) =>
          toast.error(`Không kéo lại được sao kê ${day}`, {
            description: pullErrorText(err)
          })
      }
    );

  if (admin && !can(Capability.PULL_STATEMENT)) return null;

  return (
    <ZButton
      onClick={handleClick}
      disabled={disabled || pull.isPending}
      aria-busy={pull.isPending || undefined}
      {...props}
    >
      {pull.isPending && <Icons.spinner className='size-4 animate-spin' />}
      {children}
    </ZButton>
  );
}
