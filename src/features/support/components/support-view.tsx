'use client';

import PageContainer from '@/components/layout/page-container';
import { ZGrid, zSpan } from '@/components/zentrix/primitives';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { useDetailParam } from '@/hooks/use-detail-param';
import { useIsStacked } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { TICKET_PARAM } from '../constants';
import { TicketConversation } from './ticket-conversation';
import { TicketList } from './ticket-list';

// The queue, and the chosen conversation beside it; narrow screens show one of the two
export function SupportView() {
  const { tenantsQuery, tenant, tenantName, manyTenants, scopeKnown } = useScopedTenant();
  const { id: openId, open, close } = useDetailParam(TICKET_PARAM, useIsStacked());

  return (
    <PageContainer pageTitle='Hỗ trợ thành viên'>
      <TenantsLoadNote query={tenantsQuery} />
      <ZGrid>
        <div className={cn(zSpan(openId ? 5 : 12), openId && 'max-[1180px]:hidden')}>
          <TicketList
            key={tenant?.id ?? 'all'}
            tenantId={tenant?.id}
            ready={scopeKnown}
            tenantName={manyTenants ? tenantName : undefined}
            activeId={openId}
            onOpen={open}
          />
        </div>
        {openId && (
          <div className={zSpan(7)}>
            <TicketConversation
              key={openId}
              ticketId={openId}
              tenantName={manyTenants ? tenantName : undefined}
              onClose={close}
            />
          </div>
        )}
      </ZGrid>
    </PageContainer>
  );
}
