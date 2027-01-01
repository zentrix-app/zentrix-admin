import { AuthShell } from './_components/auth-shell';
import { LoginForm } from './_components/login-form';

export default function AdminLoginPage() {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}
