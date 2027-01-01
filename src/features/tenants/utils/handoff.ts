import type { TenantConnectionDto } from '../api/connection';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);
const LATER = 'Zentrix sẽ gửi sau';

const isLocal = (url: string): boolean =>
  URL.canParse(url) && LOCAL_HOSTS.has(new URL(url).hostname);

// Callbacks to hand to the broker: local ones only matter on a developer machine.
// Empty while another tenant holds the callback, because this tenant will get its own.
export function callbacksToSend({ redirectUris, sharedWith }: TenantConnectionDto): string[] {
  if (sharedWith.length > 0) return [];
  const remote = redirectUris.filter((url) => !isLocal(url));
  return remote.length > 0 ? remote : redirectUris;
}

// Where the broker's members sign in; each broker has its own address. Empty while it has none.
export function memberSignInUrl(connection: TenantConnectionDto): string {
  const [callback] = callbacksToSend(connection);
  return callback && URL.canParse(callback) ? new URL(callback).origin : '';
}

// Empty while the public broker address is not configured
export const webhookUrl = (connection: TenantConnectionDto, brokerUrl: string): string =>
  brokerUrl && `${brokerUrl}${connection.webhookPath}`;

// Message for the broker's engineers; secrets are only mentioned, never included
export function handoffText(
  tenantName: string,
  connection: TenantConnectionDto,
  brokerUrl: string
): string {
  return [
    `Thông tin kết nối Zentrix cho ${tenantName}`,
    `Trang đăng nhập cho khách của sàn: ${memberSignInUrl(connection) || LATER}`,
    '',
    '1. Đăng nhập SSO (OpenID Connect)',
    `- Callback (redirect URI) cần đăng ký: ${callbacksToSend(connection).join(', ') || LATER}`,
    '- Authorization Code + PKCE (S256), scope: openid email profile',
    '- Gửi lại cho Zentrix: Issuer URL, Client ID và Client secret nếu có',
    '',
    '2. Webhook lệnh',
    `- URL (POST): ${webhookUrl(connection, brokerUrl) || LATER}`,
    '- Khóa ký: Zentrix gửi qua kênh riêng',
    '',
    '3. Sao kê hằng ngày',
    '- Gửi lại cho Zentrix: địa chỉ https để tải sao kê và token truy cập',
    '',
    'Client secret và token phải gửi qua kênh riêng, không gửi chung với tin nhắn này.'
  ].join('\n');
}
