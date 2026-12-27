export enum NoticeLevel {
  WARN = 'warn',
  CRITICAL = 'critical'
}

// Backend key of "the vault cannot pay the members"
export const VAULT_NOTICE_KEY = 'vault';

export interface NoticeDto {
  key: string;
  level: NoticeLevel;
  tenantCode?: string;
  title: string;
  detail: string;
  // Page of this console that deals with it
  href?: string;
}
