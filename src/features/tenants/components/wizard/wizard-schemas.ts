import { z } from 'zod';

export enum SsoProtocol {
  OIDC = 'OIDC',
  SAML = 'SAML'
}

export enum StatementSource {
  API = 'API',
  UPLOAD = 'UPLOAD'
}

export enum OpenMode {
  NOW = 'NOW',
  SCHEDULE = 'SCHEDULE'
}

export const infoSchema = z.object({
  name: z.string().trim().min(2, 'Nhập tên sàn (ít nhất 2 ký tự)'),
  code: z.string().regex(/^[a-z0-9-]{2,20}$/, 'Mã 2–20 ký tự: chữ thường, số hoặc gạch ngang'),
  techEmail: z.email('Email không đúng định dạng')
});

export const ssoSchema = z.object({
  protocol: z.enum(SsoProtocol),
  issuerUrl: z.url('Nhập URL hợp lệ'),
  clientId: z.string().trim().min(1, 'Nhập Client ID'),
  clientSecret: z.string().min(1, 'Nhập Client secret sàn gửi'),
  customerClaim: z.string().trim().min(1, 'Nhập tên trường trong token')
});

export const tradeDataSchema = z.object({
  source: z.enum(StatementSource),
  pullTime: z.string().min(1),
  format: z.string().min(1)
});

export const f0Schema = z.object({
  partnerId: z.string().trim().min(1, 'Chọn gợi ý từ sàn hoặc nhập Client ID của F0'),
  referralCode: z.string().regex(/^[A-Z0-9]{4,12}$/, 'Mã 4–12 ký tự in hoa hoặc số'),
  sendInvite: z.boolean()
});

export const openSchema = z
  .object({
    mode: z.enum(OpenMode),
    scheduledAt: z.string(),
    showOnPicker: z.boolean(),
    inviteF0: z.boolean()
  })
  .refine((v) => v.mode === OpenMode.NOW || v.scheduledAt.length > 0, {
    message: 'Chọn thời điểm mở',
    path: ['scheduledAt']
  });

export type InfoValues = z.infer<typeof infoSchema>;
export type SsoValues = z.infer<typeof ssoSchema>;
export type TradeDataValues = z.infer<typeof tradeDataSchema>;
export type F0Values = z.infer<typeof f0Schema>;
export type OpenValues = z.infer<typeof openSchema>;

export interface WizardDraft {
  info: InfoValues;
  sso: SsoValues;
  ssoTested: boolean;
  tradeData: TradeDataValues;
  statementTested: boolean;
  f0: F0Values;
  open: OpenValues;
}
