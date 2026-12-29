export enum TicketStatus {
  OPEN = 'OPEN',
  ANSWERED = 'ANSWERED',
  CLOSED = 'CLOSED'
}

export enum TicketCategory {
  WITHDRAWAL = 'WITHDRAWAL',
  COMMISSION = 'COMMISSION',
  ACCOUNT = 'ACCOUNT',
  FEEDBACK = 'FEEDBACK',
  OTHER = 'OTHER'
}

export enum MessageAuthor {
  MEMBER = 'MEMBER',
  ADMIN = 'ADMIN'
}

export interface TicketDto {
  id: string;
  tenantId: string;
  tenantCode: string;
  memberName: string;
  category: string;
  subject: string;
  status: TicketStatus;
  // Withdrawal id or trade ticket the member pointed at
  reference?: string;
  updatedAt: string;
}

export interface TicketMessageDto {
  id: string;
  from: MessageAuthor;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface TicketDetailDto extends TicketDto {
  // Oldest first
  messages: TicketMessageDto[];
}

export interface TicketFilters {
  status: TicketStatus;
  category?: TicketCategory;
  tenantId?: string;
}
