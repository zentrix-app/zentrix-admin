'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { Icons } from '@/components/icons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAppForm } from '@/components/ui/tanstack-form';
import { toast } from 'sonner';

const DEFAULT_ADMIN_EMAIL = 'admin@sim.local';
const DEFAULT_ADMIN_PASSWORD = 'b36d7319c2e34c839fb22da0';

const loginSchema = z.object({
  email: z.string().min(1, 'Vui lòng nhập Email').email('Email không đúng định dạng'),
  password: z.string().min(1, 'Vui lòng nhập Mật khẩu')
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useAppForm({
    defaultValues: {
      email: DEFAULT_ADMIN_EMAIL,
      password: DEFAULT_ADMIN_PASSWORD
    } as LoginFormValues,
    validators: {
      onSubmit: ({ value }) => {
        const result = loginSchema.safeParse(value);
        if (!result.success) {
          const firstErr = result.error.issues[0]?.message || 'Vui lòng kiểm tra lại thông tin';
          toast.error(firstErr);
          return firstErr;
        }
        return undefined;
      }
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      const toastId = toast.loading('Đang xác thực thông tin Quản trị...');
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: value.email.trim(), password: value.password })
        });

        const json = await res.json().catch(() => null);

        if (!res.ok || !json?.success) {
          const msg = json?.error?.message || 'Email hoặc mật khẩu Quản trị không chính xác';
          toast.error(msg, { id: toastId });
          return;
        }

        toast.success('Xác thực Super Admin thành công! Đang chuyển hướng...', { id: toastId });
        router.push('/');
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Lỗi kết nối tới máy chủ xác thực';
        toast.error(msg, { id: toastId });
      } finally {
        setIsSubmitting(false);
      }
    }
  });

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await form.handleSubmit();
  };

  return (
    <div className='min-h-screen w-full flex items-center justify-center p-4 bg-background relative overflow-hidden'>
      {/* Background glow effects */}
      <div className='absolute -top-40 -left-40 size-96 rounded-full bg-primary/10 blur-[120px] pointer-events-none' />
      <div className='absolute -bottom-40 -right-40 size-96 rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none' />

      <Card className='w-full max-w-md bg-card/60 border border-primary/20 shadow-2xl backdrop-blur-xl rounded-2xl relative overflow-hidden'>
        <div className='absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-emerald-400 to-primary' />

        <CardHeader className='space-y-2 text-center pb-6 pt-8'>
          <div className='mx-auto size-14 rounded-2xl bg-gradient-to-br from-emerald-400 via-primary to-cyan-500 p-[2px] shadow-xl shadow-primary/25'>
            <div className='w-full h-full bg-card rounded-[14px] flex items-center justify-center'>
              <svg
                className='size-7 text-primary'
                viewBox='0 0 32 32'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
              >
                <path
                  d='M7 8.5h18a1 1 0 0 1 .8 1.6L12.5 22H25a1 1 0 1 1 0 2H7a1 1 0 0 1-.8-1.6L19.5 10.5H7a1 1 0 0 1 0-2z'
                  fill='currentColor'
                />
              </svg>
            </div>
          </div>
          <CardTitle className='text-2xl font-black uppercase tracking-tight text-foreground'>
            Zentrix Admin Console
          </CardTitle>
          <CardDescription className='text-xs text-muted-foreground'>
            Cổng quản trị nội bộ LAN dành riêng cho Platform Operator & Super Admin
          </CardDescription>
        </CardHeader>

        <CardContent className='space-y-5 px-6 pb-8'>
          <form.AppForm>
            <form onSubmit={handleFormSubmit} className='space-y-4'>
              <form.AppField name='email'>
                {(field) => (
                  <div className='space-y-1.5'>
                    <label
                      htmlFor='admin-email'
                      className='text-xs font-bold text-muted-foreground uppercase tracking-wider'
                    >
                      Email Quản Trị
                    </label>
                    <input
                      id='admin-email'
                      type='email'
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder='admin@zentrix.io'
                      className='w-full bg-muted/20 border border-border/60 rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all'
                    />
                    {field.state.meta.errors?.[0] && (
                      <p className='text-xs text-destructive font-medium'>
                        {String(field.state.meta.errors[0])}
                      </p>
                    )}
                  </div>
                )}
              </form.AppField>

              <form.AppField name='password'>
                {(field) => (
                  <div className='space-y-1.5'>
                    <label
                      htmlFor='admin-password'
                      className='text-xs font-bold text-muted-foreground uppercase tracking-wider'
                    >
                      Mật Khẩu Quản Trị
                    </label>
                    <input
                      id='admin-password'
                      type='password'
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder='••••••••••••'
                      className='w-full bg-muted/20 border border-border/60 rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all'
                    />
                    {field.state.meta.errors?.[0] && (
                      <p className='text-xs text-destructive font-medium'>
                        {String(field.state.meta.errors[0])}
                      </p>
                    )}
                  </div>
                )}
              </form.AppField>

              <div className='pt-2'>
                <Button
                  type='submit'
                  disabled={isSubmitting}
                  className='w-full h-11 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-black text-sm gap-2 shadow-lg shadow-primary/20 transition-all cursor-pointer'
                >
                  {isSubmitting ? (
                    <Icons.spinner className='size-4 animate-spin' />
                  ) : (
                    <Icons.shieldCheck className='size-4' />
                  )}
                  <span>Xác Thực & Truy Cập Console</span>
                </Button>
              </div>
            </form>
          </form.AppForm>

          <div className='p-3 rounded-xl bg-muted/15 border border-border/30 text-[11px] text-muted-foreground space-y-1'>
            <div className='font-bold flex items-center gap-1.5 text-foreground'>
              <Icons.info className='size-3.5 text-primary' />
              <span>Internal LAN Mode (Port :3001):</span>
            </div>
            <p className='font-mono text-[10px] break-all text-muted-foreground'>
              Default Admin: <span className='text-primary font-bold'>{DEFAULT_ADMIN_EMAIL}</span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
