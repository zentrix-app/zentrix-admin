import { notFound } from 'next/navigation';

// Any address no other route answers
export default function UnmatchedPage() {
  notFound();
}
