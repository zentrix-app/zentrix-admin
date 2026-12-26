import { z } from 'zod';
import {
  secretRequired,
  tokenRequired,
  type SsoFormValues,
  type TenantConnectionDto
} from '../../api/connection';

const NAME_MAX = 200;
// Same rule as the backend; the code cannot change after creation
const CODE_RE = /^[a-z0-9][a-z0-9-]{1,49}$/;
// Would collide with the /tenants/new page
const RESERVED_CODES = new Set(['new']);
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);
const URL_MESSAGE = 'Nhập địa chỉ https hợp lệ';

// https everywhere, plain http only for a local test server
export function isSecureUrl(value: string): boolean {
  if (!URL.canParse(value.trim())) return false;
  const url = new URL(value.trim());
  return url.protocol === 'https:' || (url.protocol === 'http:' && LOCAL_HOSTS.has(url.hostname));
}

export const nameSchema = z
  .string()
  .trim()
  .min(1, 'Nhập tên sàn')
  .max(NAME_MAX, `Tên sàn tối đa ${NAME_MAX} ký tự`);

export const infoSchema = z.object({
  name: nameSchema,
  code: z
    .string()
    .regex(CODE_RE, 'Mã 2–50 ký tự: chữ thường, số hoặc gạch ngang, không bắt đầu bằng gạch ngang')
    .refine((code) => !RESERVED_CODES.has(code), 'Mã này được hệ thống dùng, hãy chọn mã khác')
});

// Statements are pulled from the internet; the backend also refuses private addresses
const isPublicUrl = (value: string) =>
  isSecureUrl(value) && !LOCAL_HOSTS.has(new URL(value.trim()).hostname);

const optionalUrl = z.string().refine((v) => !v.trim() || isSecureUrl(v), URL_MESSAGE);

// Any field may stay blank here; stricter rules are added per form below
const ssoEditSchema = z.object({
  issuer: optionalUrl.refine((v) => !v.includes('?'), 'Issuer URL không được chứa dấu ?'),
  clientId: z.string(),
  clientSecret: z.string()
});

const dataEditSchema = z.object({
  statementUrl: z
    .string()
    .refine((v) => !v.trim() || isPublicUrl(v), 'Nhập địa chỉ https truy cập được từ internet'),
  removeUrl: z.boolean(),
  statementToken: z.string(),
  noToken: z.boolean(),
  enabled: z.boolean()
});

// Saved credentials must be typed again when they would go to another server
export const ssoEditSchemaFor = (current: TenantConnectionDto) =>
  ssoEditSchema.extend({ noSecret: z.boolean() }).superRefine((v, ctx) => {
    if (v.noSecret || v.clientSecret.trim() || !secretRequired(current, v)) return;
    ctx.addIssue({
      code: 'custom',
      path: ['clientSecret'],
      message: 'Đổi Issuer URL thì phải nhập lại Client secret'
    });
  });

export const dataEditSchemaFor = (current: TenantConnectionDto) =>
  dataEditSchema.superRefine((v, ctx) => {
    if (v.noToken || v.statementToken.trim() || !tokenRequired(current, v)) return;
    ctx.addIssue({
      code: 'custom',
      path: ['statementToken'],
      message: 'Đổi sang máy chủ khác thì phải nhập lại token'
    });
  });

const isBlank = (v: SsoFormValues) =>
  !v.issuer.trim() && !v.clientId.trim() && !v.clientSecret.trim();

// Creating: skip SSO entirely, or give issuer and client id; the secret stays optional
export const ssoCreateSchema = ssoEditSchema.superRefine((value, ctx) => {
  if (isBlank(value)) return;
  const required: [keyof SsoFormValues, string][] = [
    ['issuer', 'Nhập Issuer URL'],
    ['clientId', 'Nhập Client ID']
  ];
  for (const [path, message] of required) {
    if (!value[path].trim()) ctx.addIssue({ code: 'custom', path: [path], message });
  }
});

export type InfoValues = z.infer<typeof infoSchema>;

export interface WizardDraft {
  info: InfoValues;
  sso: SsoFormValues;
}

export const EMPTY_DRAFT: WizardDraft = {
  info: { name: '', code: '' },
  sso: { issuer: '', clientId: '', clientSecret: '' }
};
