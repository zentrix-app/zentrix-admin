export const SERVICE_LABEL: Record<string, string> = {
  'zentrix-api-public': 'API (từ internet)',
  'zentrix-ingress': 'Cổng vào trên server',
  'zentrix-broker-svc': 'Nhận dữ liệu từ sàn',
  'zentrix-broker-sim': 'Sàn mô phỏng',
  'zentrix-broker-oidc': 'Đăng nhập của sàn mô phỏng'
};

const GITHUB = 'https://github.com/zentrix-app';
export const BACKEND_COMMITS = `${GITHUB}/zentrix-backend-go/commit`;
export const ADMIN_COMMITS = `${GITHUB}/zentrix-admin/commit`;
// Set at build time by next.config.ts; empty for a local build
export const ADMIN_COMMIT = process.env.APP_COMMIT_SHA ?? '';
