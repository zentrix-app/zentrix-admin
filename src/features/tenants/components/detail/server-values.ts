import type { TenantConnectionDto } from '../../api/connection';
import type { DATA_FIELDS, SSO_FIELDS } from '../../api/edit-baseline';
import type { ServerValue } from './edit-conflict-notice';

type EditedField = (typeof SSO_FIELDS)[number] | (typeof DATA_FIELDS)[number];

const stored = (has: boolean) => (has ? 'đã có' : 'chưa có');

const DESCRIBE: Record<EditedField, (c: TenantConnectionDto) => ServerValue> = {
  issuer: (c) => ({ label: 'Issuer URL', value: c.issuer || 'trống' }),
  clientId: (c) => ({ label: 'Client ID', value: c.clientId || 'trống' }),
  hasSsoSecret: (c) => ({ label: 'Client secret', value: stored(c.hasSsoSecret) }),
  statementUrl: (c) => ({ label: 'Địa chỉ sao kê', value: c.statementUrl || 'trống' }),
  hasStatementToken: (c) => ({ label: 'Token sao kê', value: stored(c.hasStatementToken) }),
  enabled: (c) => ({ label: 'Kết nối dữ liệu', value: c.enabled ? 'đang bật' : 'đang tắt' })
};

export const describeServer = (
  fields: readonly EditedField[],
  server: TenantConnectionDto
): ServerValue[] => fields.map((field) => DESCRIBE[field](server));
