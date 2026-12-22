import { redirect } from 'next/navigation';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';

// The backend has no tenant-create API yet; tenants come from backend config
export default function NewTenantPage() {
  redirect(ADMIN_ROUTES.tenants);
}
