import { EmailsView } from '@/features/emails/components/emails-view';
import { SuperAdminGate } from '@/features/team/components/super-admin-gate';

export default function EmailsPage() {
  return (
    <SuperAdminGate>
      <EmailsView />
    </SuperAdminGate>
  );
}
