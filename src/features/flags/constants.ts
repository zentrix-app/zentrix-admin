export enum TenantFlagChoice {
  FOLLOW = 'FOLLOW',
  OFF = 'OFF'
}

export const TENANT_CHOICE_OPTIONS = [
  { value: TenantFlagChoice.FOLLOW, label: 'Theo hệ thống' },
  { value: TenantFlagChoice.OFF, label: 'Tắt riêng' }
];

interface FlagImpact {
  on: string;
  off: string;
}

const DEFAULT_IMPACT: FlagImpact = {
  on: 'Tính năng bật ngay cho mọi sàn, trừ các sàn đang tắt riêng.',
  off: 'Tính năng tắt ngay cho mọi sàn.'
};

// What happens right after the global switch flips, per backend flag key
const FLAG_IMPACT = new Map<string, FlagImpact>([
  [
    'withdrawals',
    {
      on: 'Người dùng tạo được lệnh rút mới ngay, trừ các sàn đang tắt riêng.',
      off: 'Không ai tạo được lệnh rút mới, ở mọi sàn. Lệnh đang chạy không bị ảnh hưởng.'
    }
  ],
  [
    'auto_withdraw',
    {
      on: 'Hệ thống bắt đầu tự tạo lệnh rút tiền thật cho người dùng đã bật tự động rút, trừ các sàn đang tắt riêng.',
      off: 'Hệ thống ngừng tự tạo lệnh rút. Người dùng vẫn rút tay được.'
    }
  ],
  [
    'kyc_required',
    {
      on: 'Chặn rút tiền ngay với mọi thành viên chưa được duyệt hồ sơ xác minh, cả rút tay lẫn tự động, trừ các sàn đang tắt riêng. Lệnh đang chờ duyệt của họ cũng không duyệt được cho tới khi hồ sơ được duyệt.',
      off: 'Thành viên rút được tiền mà không cần xác minh danh tính, ở mọi sàn.'
    }
  ]
]);

export const flagImpact = (key: string, enabled: boolean): string => {
  const impact = FLAG_IMPACT.get(key) ?? DEFAULT_IMPACT;
  return enabled ? impact.on : impact.off;
};
