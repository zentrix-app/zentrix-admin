'use client';

import { ReloadNotice } from '@/components/layout/error-notice';
import './globals.css';

// Replaces the root layout, so it brings its own document and styles
export default function GlobalError({ error }: { error: unknown }) {
  return (
    <html lang='vi'>
      <body className='bg-z-bg text-z-fg flex min-h-dvh flex-col text-sm'>
        <title>Lỗi · Zentrix Admin Console</title>
        <ReloadNotice error={error} />
      </body>
    </html>
  );
}
