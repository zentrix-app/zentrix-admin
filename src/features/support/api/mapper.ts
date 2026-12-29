import { enumLookup } from '@/lib/enum-lookup';
import type { TicketMessageRaw, TicketRaw } from '@/lib/services/compliance.types';
import {
  MessageAuthor,
  TicketStatus,
  type TicketDetailDto,
  type TicketDto,
  type TicketMessageDto
} from './types';

const STATUSES = enumLookup(TicketStatus);

export const toTicket = (raw: TicketRaw): TicketDto => ({
  id: raw.id,
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  memberName: raw.member_name,
  category: raw.category,
  subject: raw.subject,
  // An unknown status still needs somebody to look at it
  status: STATUSES.get(raw.status) ?? TicketStatus.OPEN,
  reference: raw.reference || undefined,
  updatedAt: raw.updated_at
});

const toMessage = (raw: TicketMessageRaw): TicketMessageDto => ({
  id: raw.id,
  from: raw.from === MessageAuthor.ADMIN ? MessageAuthor.ADMIN : MessageAuthor.MEMBER,
  authorName: raw.author_name,
  body: raw.body,
  createdAt: raw.created_at
});

export const toTicketDetail = (raw: TicketRaw): TicketDetailDto => ({
  ...toTicket(raw),
  messages: (raw.messages ?? []).map(toMessage)
});
