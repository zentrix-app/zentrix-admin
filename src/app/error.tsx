'use client';

import { ReloadNotice } from '@/components/layout/error-notice';

// A crash in the login page or in the page frame itself
export default function AppError({ error }: { error: unknown }) {
  return <ReloadNotice error={error} />;
}
