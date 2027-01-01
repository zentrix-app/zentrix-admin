'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import type { Credentials } from './login-steps';

const DEFAULT_LOGIN_ERROR = 'Email, mật khẩu hoặc mã 2FA không chính xác';
const CONNECTION_ERROR = 'Chưa kết nối được máy chủ xác thực, hãy thử lại';

// Email, password and code go in one request (auth-svc AdminLoginRequest); the steps exist only on screen
export function useAdminLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string>();

  const login = async ({ email, password }: Credentials, totp: string): Promise<boolean> => {
    setIsSubmitting(true);
    setError(undefined);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, totp_code: totp })
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error?.message || DEFAULT_LOGIN_ERROR);
        setIsSubmitting(false);
        return false;
      }
    } catch {
      setError(CONNECTION_ERROR);
      setIsSubmitting(false);
      return false;
    }
    // Data cached for a previous account must not show under this one
    queryClient.clear();
    // Stays busy until the page changes, so the code is not sent twice
    router.push('/');
    router.refresh();
    return true;
  };

  return { login, isSubmitting, error, clearError: () => setError(undefined) };
}
