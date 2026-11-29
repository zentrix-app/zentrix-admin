// Sample flag catalog; no feature flag service exists in the backend yet
import { PlanFeature } from '@/features/subscriptions/api/types';
import { PLAN_FEATURE_LABEL } from '@/features/subscriptions/constants';
import { FeatureFlagDto, FlagOverride, FlagType } from './types';

const PLAN_FLAG_DESCRIPTION: Record<PlanFeature, string> = {
  [PlanFeature.CUSTOM_DOMAIN]: 'Portal chạy trên tên miền riêng của sàn',
  [PlanFeature.SSO_SAML]: 'Đăng nhập nhân viên sàn qua SAML 2.0',
  [PlanFeature.WEBHOOKS]: 'Gửi sự kiện lệnh, hoa hồng, lệnh rút tới endpoint của sàn',
  [PlanFeature.API_ACCESS]: 'Cấp API key cho backend của sàn',
  [PlanFeature.MULTI_WALLET]: 'Nhiều ví nóng cho từng chuỗi / mục đích',
  [PlanFeature.WHITE_LABEL]: 'Ẩn thương hiệu Zentrix trên portal và email',
  [PlanFeature.PRIORITY_SUPPORT]: 'Kênh hỗ trợ ưu tiên với SLA phản hồi',
  [PlanFeature.AUDIT_EXPORT]: 'Xuất nhật ký thao tác ra CSV'
};

const PLAN_FLAG_OVERRIDES: Partial<Record<PlanFeature, Record<string, FlagOverride>>> = {
  [PlanFeature.CUSTOM_DOMAIN]: { sanb: FlagOverride.ON },
  [PlanFeature.AUDIT_EXPORT]: { sanc: FlagOverride.OFF }
};

const PLAN_FLAGS: FeatureFlagDto[] = Object.values(PlanFeature).map((feature) => ({
  key: `plan.${feature.toLowerCase()}`,
  name: PLAN_FEATURE_LABEL[feature],
  description: PLAN_FLAG_DESCRIPTION[feature],
  type: FlagType.PLAN,
  enabled: true,
  planFeature: feature,
  overrides: PLAN_FLAG_OVERRIDES[feature] ?? {},
  updatedBy: 'Hệ thống',
  updatedAt: '2026-10-01T08:00:00'
}));

export const MOCK_FLAGS: FeatureFlagDto[] = [
  {
    key: 'payout.auto_retry',
    name: 'Tự gửi lại lệnh rút lỗi',
    description: 'Thử lại lệnh rút thất bại do gas / RPC tối đa 3 lần',
    type: FlagType.OPS,
    enabled: true,
    overrides: { sanb: FlagOverride.OFF },
    updatedBy: 'Lê Hoàng',
    updatedAt: '2026-11-27T16:20:00'
  },
  {
    key: 'wallet.multi_chain',
    name: 'Ví nóng đa chuỗi',
    description: 'Cho phép ví nóng trên BSC, Tron và Ethereum',
    type: FlagType.RELEASE,
    enabled: true,
    rolloutPct: 25,
    overrides: { exness: FlagOverride.ON },
    updatedBy: 'Phạm Quân',
    updatedAt: '2026-11-25T10:05:00'
  },
  {
    key: 'portal.new_overview',
    name: 'Trang tổng quan portal mới',
    description: 'Bố cục tổng quan mới cho thành viên trên portal',
    type: FlagType.RELEASE,
    enabled: true,
    rolloutPct: 50,
    overrides: {},
    updatedBy: 'Phạm Quân',
    updatedAt: '2026-11-28T14:42:00'
  },
  {
    key: 'statements.auto_pull',
    name: 'Tự kéo sao kê hằng ngày',
    description: 'Kéo sao kê từ sàn lúc 09:00 giờ VN và đối soát tự động',
    type: FlagType.OPS,
    enabled: true,
    overrides: { sanc: FlagOverride.OFF },
    updatedBy: 'Lê Hoàng',
    updatedAt: '2026-11-20T09:00:00'
  },
  ...PLAN_FLAGS
];
