'use client';

import { Breadcrumbs, type Crumb } from '@/components/layout/header-breadcrumb';
import { HeaderActions } from '@/components/layout/header';
import { PageHeaderSlot } from '@/components/layout/header-slot';

export type HeaderCrumb = Crumb;

// Shell header with tenant-aware crumbs (name instead of code, wizard step)
export function TenantHeaderSlot({ crumbs }: { crumbs: HeaderCrumb[] }) {
  return (
    <PageHeaderSlot>
      <Breadcrumbs crumbs={crumbs} />
      <span className='flex-1' />
      <HeaderActions />
    </PageHeaderSlot>
  );
}
