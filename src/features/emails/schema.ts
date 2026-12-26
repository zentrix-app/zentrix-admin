import { z } from 'zod';
import type { EmailContent, EmailVariable } from './api/types';
import { CONTENT_LIMITS, MAX_SENDER_NAME } from './constants';

const PLACEHOLDER_RE = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
const BRACES_RE = /\{\{|\}\}/;
const SENDER_NAME_RE = /^[^<>"@\p{Cc}]*$/u;

// Why the placeholders in a text cannot be filled, or undefined when they all can
export function placeholderProblem(text: string, known: ReadonlySet<string>): string | undefined {
  for (const [, name] of text.matchAll(PLACEHOLDER_RE)) {
    if (!known.has(name)) return `Không có biến {{${name}}}, hãy chọn trong danh sách bên dưới`;
  }
  return BRACES_RE.test(text.replace(PLACEHOLDER_RE, ''))
    ? 'Biến viết sai, hãy viết dạng {{ten_bien}}'
    : undefined;
}

export function emailContentSchema(variables: EmailVariable[]) {
  const known = new Set(variables.map((v) => v.name));
  const text = (field: keyof EmailContent) =>
    z
      .string()
      .trim()
      .max(CONTENT_LIMITS[field], `Tối đa ${CONTENT_LIMITS[field]} ký tự`)
      .superRefine((value, ctx) => {
        const message = placeholderProblem(value, known);
        if (message) ctx.addIssue({ code: 'custom', message });
      });
  const required = (field: keyof EmailContent) =>
    text(field).refine((v) => v.length > 0, 'Không được để trống');
  return z.object({
    subject: required('subject'),
    title: required('title'),
    body: required('body'),
    note: text('note')
  });
}

const email = z.string().trim().email('Email không đúng định dạng');

export const testRecipientSchema = z.object({ recipient: email });

export const emailSettingsSchema = z.object({
  fromName: z
    .string()
    .trim()
    .max(MAX_SENDER_NAME, `Tối đa ${MAX_SENDER_NAME} ký tự`)
    .regex(SENDER_NAME_RE, 'Tên không được chứa < > " @'),
  fromEmail: z.union([z.literal(''), email])
});

export const sameContent = (a: EmailContent, b: EmailContent): boolean =>
  a.subject === b.subject && a.title === b.title && a.body === b.body && a.note === b.note;
