'use client';

import PageContainer from '@/components/layout/page-container';
import { ZCard, ZCardBody, ZGrid, zSpan } from '@/components/zentrix/primitives';
import { ALL_TENANTS_LABEL } from '@/features/members/constants';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { useDetailParam } from '@/hooks/use-detail-param';
import { useIsStacked } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { TICKET_PARAM } from '../constants';
import { TicketConversation } from './ticket-conversation';
import { TicketList } from './ticket-list';

// Queue on the left, conversation on the right; narrow screens show one of the two
export function SupportView() {
  const { tenantsQuery, tenant, tenantName, scopeKnown } = useScopedTenant();
  const { id: openId, open, close } = useDetailParam(TICKET_PARAM, useIsStacked());

  return (
    <PageContainer pageEyebrow={tenant?.name ?? ALL_TENANTS_LABEL} pageTitle='Hỗ trợ thành viên'>
      <TenantsLoadNote query={tenantsQuery} />
      <ZGrid>
        <div className={cn(zSpan(5), openId && 'max-[1180px]:hidden')}>
          <TicketList
            key={tenant?.id ?? 'all'}
            tenantId={tenant?.id}
            ready={scopeKnown}
            tenantName={tenantName}
            activeId={openId}
            onOpen={open}
          />
        </div>
        <div className={cn(zSpan(7), !openId && 'max-[1180px]:hidden')}>
          {openId ? (
            <TicketConversation
              key={openId}
              ticketId={openId}
              tenantName={tenantName}
              onBack={close}
            />
          ) : (
            <ZCard aria-label='Nội dung yêu cầu'>
              <ZCardBody className='text-z-muted items-center py-16 text-center text-[13px]'>
                Chọn một yêu cầu để đọc và trả lời.
              </ZCardBody>
            </ZCard>
          )}
        </div>
      </ZGrid>
    </PageContainer>
  );
}
