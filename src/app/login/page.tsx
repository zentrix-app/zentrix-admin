import { Icons } from '@/components/icons';
import { ZPill } from '@/components/zentrix/primitives';
import { fetchLoginMethod } from '@/lib/auth/login-method';
import { LoginMethod } from '@/lib/services/team.types';
import { CodeLoginForm } from './_components/code-login-form';
import { LoginForm } from './_components/login-form';

// The answer belongs to the running backend, not to the build
export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const method = await fetchLoginMethod();
  return (
    <div className='bg-z-bg text-z-fg flex min-h-screen items-center justify-center px-4 py-6 text-sm max-[520px]:items-start max-[520px]:pt-10'>
      <div className='flex w-full max-w-[460px] flex-col items-center gap-5'>
        <div className='flex items-center gap-2.5'>
          <span className='bg-z-primary text-z-on-primary inline-flex size-8 shrink-0 items-center justify-center rounded-[10px]'>
            <Icons.zLogo size={20} aria-hidden='true' />
          </span>
          <span className='text-base font-bold'>Zentrix</span>
        </div>
        <main className='bg-z-surface border-z-card-line shadow-z-elev flex w-full flex-col gap-[22px] rounded-3xl border p-8 max-[520px]:rounded-[20px] max-[520px]:px-5 max-[520px]:py-6'>
          <div>
            <ZPill>
              <Icons.shieldCheck className='size-3' aria-hidden='true' /> Quản trị viên
            </ZPill>
            <h1 className='m-0 mt-3 text-2xl font-bold'>Đăng nhập quản trị</h1>
            <p className='text-z-muted m-0 mt-1.5 text-[12px]'>
              Dành cho đội vận hành Zentrix và sàn đối tác đã được cấp tài khoản.
            </p>
          </div>
          {method === LoginMethod.EMAIL_CODE && <CodeLoginForm />}
          {method === LoginMethod.PASSWORD && <LoginForm />}
          {!method && (
            <p role='alert' className='text-z-down-text m-0 text-[12px]'>
              Máy chủ xác thực chưa trả lời. Hãy tải lại trang sau ít phút.
            </p>
          )}
        </main>
      </div>
    </div>
  );
}
