import { HealthLevel } from '@/features/tenants/api/types';
import { codedErrorText } from '@/lib/api-error';
import type { WebhookEndpointDto } from './api/types';
import { WEBHOOK_RATE_WARN } from './constants';

export const formatRate = (rate: number): string => `${Number((rate * 100).toFixed(1))}%`;

export function rateLevel(rate: number | undefined): HealthLevel {
  if (rate === undefined) return HealthLevel.NONE;
  return rate >= WEBHOOK_RATE_WARN ? HealthLevel.OK : HealthLevel.DOWN;
}

// The picked endpoint while it exists: once it is deleted the history shows every endpoint again
export const liveEndpointId = (
  endpoints: Pick<WebhookEndpointDto, 'id'>[],
  picked?: string
): string | undefined => endpoints.find((e) => e.id === picked)?.id;

// Vietnamese reason of a refused key or webhook action
export const developerErrorText = codedErrorText(
  new Map([
    ['key_already_revoked', 'khoá này đã được thu hồi rồi'],
    ['delivery_in_progress', 'lần gửi này đang chạy, hãy đợi kết quả'],
    ['delivery_already_delivered', 'sàn đã nhận lần gửi này rồi'],
    ['webhook_disabled', 'endpoint đang tắt, hãy bật lại trước'],
    ['encryption_not_configured', 'máy chủ chưa cấu hình khoá mã hoá']
  ])
);
