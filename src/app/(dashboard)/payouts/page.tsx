import { redirect } from 'next/navigation';

// The payouts screen is superseded by the withdrawals queue
export default function PayoutsPage() {
  redirect('/withdrawals');
}
