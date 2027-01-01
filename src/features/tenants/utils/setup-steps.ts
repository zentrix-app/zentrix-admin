import { isSsoComplete, type TenantConnectionDto } from '../api/connection';
import type { TenantDto } from '../api/types';

export enum SetupStep {
  HANDOFF = 'HANDOFF',
  SSO = 'SSO',
  WEBHOOK = 'WEBHOOK',
  STATEMENT = 'STATEMENT',
  ACTIVATE = 'ACTIVATE',
  FIRST_DATA = 'FIRST_DATA'
}

export interface SetupStepStatus {
  step: SetupStep;
  done: boolean;
  note: string;
  // The note names something that stops this step
  blocked?: boolean;
}

export const callbackSharedText = (sharedWith: string[]): string =>
  `Callback đang dùng chung với sàn ${sharedWith.join(', ')}. Thêm callback riêng cho sàn này vào AUTH_SSO_REDIRECT_URIS trên máy chủ rồi khởi động lại backend.`;

// Why the backend would refuse to activate the tenant; null when it would not
export function activationBlock(connection: TenantConnectionDto): string | null {
  if (!isSsoComplete(connection)) return 'Cần đủ Issuer URL và Client ID ở mục Kết nối.';
  return connection.sharedWith.length > 0 ? callbackSharedText(connection.sharedWith) : null;
}

function firstDataStep(tenant: TenantDto, connection: TenantConnectionDto): SetupStepStatus {
  const base = { step: SetupStep.FIRST_DATA, done: !!tenant.f0 };
  if (base.done) return { ...base, note: 'Sàn đã báo tổng đại lý F0.' };
  if (!connection.enabled) {
    return { ...base, blocked: true, note: 'Kết nối dữ liệu đang tắt, bật lại ở mục Kết nối.' };
  }
  return {
    ...base,
    note: 'F0, F1, F2 tự hiện khi sàn gửi dữ liệu tuyến, bạn không phải nhập gì.'
  };
}

function ssoNote(done: boolean, isActive: boolean): string {
  if (!done) return 'Điền Issuer URL và Client ID do sàn gửi lại.';
  return isActive ? 'Đã lưu.' : 'Đã lưu. Nên bấm Thử kết nối trước khi kích hoạt.';
}

export function setupSteps(tenant: TenantDto, connection: TenantConnectionDto): SetupStepStatus[] {
  const ssoDone = isSsoComplete(connection);
  const statementDone = !!connection.statementUrl && connection.hasStatementToken;
  const block = tenant.isActive ? null : activationBlock(connection);
  const callbackTaken = connection.sharedWith.length > 0;
  return [
    {
      step: SetupStep.HANDOFF,
      // Nothing records the sending; a client id means the broker has registered Zentrix
      done: ssoDone && !callbackTaken,
      blocked: callbackTaken,
      note: callbackTaken
        ? 'Chưa có callback riêng để gửi sàn, xem cách thêm ở mục Kết nối.'
        : 'Callback SSO và URL webhook cho đội kỹ thuật của sàn, không kèm khóa bí mật.'
    },
    {
      step: SetupStep.SSO,
      done: ssoDone,
      note: ssoNote(ssoDone, tenant.isActive)
    },
    {
      step: SetupStep.WEBHOOK,
      done: connection.hasWebhookSecret,
      note: connection.hasWebhookSecret
        ? 'Đã có khóa để sàn ký lệnh gửi về.'
        : 'Chưa có khóa thì lệnh sàn gửi về bị từ chối.'
    },
    {
      step: SetupStep.STATEMENT,
      done: statementDone,
      note: statementDone
        ? 'Zentrix tự kéo sao kê mỗi ngày.'
        : 'Có thể làm sau. Chưa có thì phải tải sao kê lên bằng tay.'
    },
    {
      step: SetupStep.ACTIVATE,
      done: tenant.isActive,
      blocked: block !== null,
      note:
        block ??
        (tenant.isActive
          ? 'Thành viên của sàn đăng nhập được.'
          : 'Sau khi kích hoạt, thành viên đăng nhập được và sàn gửi được dữ liệu.')
    },
    firstDataStep(tenant, connection)
  ];
}
