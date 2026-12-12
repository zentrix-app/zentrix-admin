import { redirect } from 'next/navigation';

// The audit log lives on the team page now
export default function AuditPage() {
  redirect('/team#audit');
}
