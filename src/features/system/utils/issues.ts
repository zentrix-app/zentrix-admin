import { MonitoringState, type SystemStatusDto } from '../api/types';
import { SERVICE_LABEL } from '../constants';

export interface SystemIssue {
  key: string;
  critical: boolean;
  text: string;
}

const MONITORING_TEXT: Record<Exclude<MonitoringState, MonitoringState.OK>, string> = {
  [MonitoringState.UNREACHABLE]:
    'Không đọc được hệ thống giám sát. Cảnh báo, dịch vụ và sao lưu bên dưới đang không rõ.',
  [MonitoringState.NOT_CONFIGURED]:
    'Môi trường này không có giám sát riêng, nên không biết tình trạng dịch vụ và sao lưu.'
};

// Everything the owner should look at, most severe first
export function systemIssues(status: SystemStatusDto): SystemIssue[] {
  const issues: SystemIssue[] = status.alerts.map((alert) => ({
    key: `${alert.name}-${alert.service}-${alert.since}`,
    critical: alert.critical,
    text: alert.summary || alert.name
  }));
  // An alert only fires after a few minutes, and the page must not say "all well" until then
  const down = status.services.filter((s) => !s.up);
  if (down.length > 0) {
    issues.push({
      key: 'down',
      critical: true,
      text: `Không trả lời: ${down.map((s) => SERVICE_LABEL[s.service] ?? s.service).join(', ')}.`
    });
  }
  if (status.monitoring !== MonitoringState.OK) {
    issues.push({
      key: 'monitoring',
      critical: status.monitoring === MonitoringState.UNREACHABLE,
      text: MONITORING_TEXT[status.monitoring]
    });
  } else if (!status.offsiteBackupAt) {
    issues.push({
      key: 'offsite',
      critical: false,
      text: 'Chưa có bản sao lưu nào nằm ngoài server. Mất server là mất cả dữ liệu lẫn bản sao lưu.'
    });
  }
  if (!status.sendsEmail) {
    issues.push({
      key: 'email',
      critical: false,
      text: 'Email chỉ được ghi vào nhật ký, không gửi tới người nhận.'
    });
  }
  return issues.toSorted((a, b) => Number(b.critical) - Number(a.critical));
}
