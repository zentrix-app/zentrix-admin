import type { Page } from '@/lib/services/base.service';
import { complianceApi } from '@/lib/services/compliance.service';
import { toTicket, toTicketDetail } from './mapper';
import type { TicketDetailDto, TicketDto, TicketFilters } from './types';

export const supportService = {
  async list(filters: TicketFilters, page: number, pageSize: number): Promise<Page<TicketDto>> {
    const result = await complianceApi.tickets({
      status: filters.status,
      category: filters.category,
      tenant_id: filters.tenantId,
      page,
      page_size: pageSize
    });
    return { ...result, items: result.items.map(toTicket) };
  },

  async ticket(id: string): Promise<TicketDetailDto> {
    return toTicketDetail(await complianceApi.ticket(id));
  },

  reply: ({ id, body }: { id: string; body: string }) => complianceApi.replyTicket(id, body),

  close: (id: string) => complianceApi.closeTicket(id)
};
