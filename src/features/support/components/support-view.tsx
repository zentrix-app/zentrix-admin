'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { ZCard, ZCardBody, ZGrid, zSpan } from '@/components/zentrix/primitives';
import { ALL_TENANTS_LABEL } from '@/features/members/constants';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { cn } from '@/lib/utils';
import { TicketConversation } from './ticket-conversation';
import { TicketList } from './ticket-list';

// Queue on the left, conversation on the right; narrow screens show one of the two
export function SupportView({ initialTicketId }: { initialTicketId?: string }) {
  const { tenantsQuery, tenant, tenantName, scopeKnown } = useScopedTenant();
  const [openId, setOpenId] = React.useState(initialTicketId);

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
            onOpen={setOpenId}
          />
        </div>
        <div className={cn(zSpan(7), !openId && 'max-[1180px]:hidden')}>
          {openId ? (
            <TicketConversation
              key={openId}
              ticketId={openId}
              tenantName={tenantName}
              onBack={() => setOpenId(undefined)}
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
