import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton, ZCard, ZIconTile } from '@/components/zentrix/primitives';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { TenantSetupGap, type TenantDto } from '../../api/types';
import { SETUP_GAP_LABEL } from '../../constants';
import { TenantTab, tenantDetailHref } from '../../routes';

export function SetupNotice({ tenant }: { tenant: TenantDto }) {
  const { can } = useCurrentAdmin();
  const missing = tenant.setupGaps.map((gap) => SETUP_GAP_LABEL[gap]).join(', ');
  return (
    <ZCard tint className='flex-row flex-wrap items-center gap-4 px-6 py-5'>
      <ZIconTile tone='info'>
        <Icons.zSettings size={18} />
      </ZIconTile>
      <div className='min-w-0 flex-1'>
        <div className='font-semibold'>Sàn chưa đủ cấu hình</div>
        <div className='text-z-muted text-[12px]'>Còn thiếu: {missing}.</div>
      </div>
      {can(Capability.VIEW_CONNECTION) && tenant.setupGaps.includes(TenantSetupGap.SSO) && (
        <ZButton asChild size='sm'>
          <Link href={tenantDetailHref(tenant.code, TenantTab.CONNECTIONS)}>Cấu hình SSO</Link>
        </ZButton>
      )}
      {can(Capability.MANAGE_TREE) && tenant.setupGaps.includes(TenantSetupGap.F0) && (
        <ZButton asChild variant='primary' size='sm'>
          <Link href={tenantDetailHref(tenant.code, TenantTab.TREE)}>
            Gán F0 <Icons.zChevronRight size={14} />
          </Link>
        </ZButton>
      )}
    </ZCard>
  );
}
