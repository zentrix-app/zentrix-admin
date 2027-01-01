import { z } from 'zod';
import { MESSAGE_MAX, PAGE_PATH_MAX, SELECTOR_MAX } from '../constants';
import { FeedbackKind, PickedElementType } from './types';

const VIEWPORT_RE = /^\d{1,5}x\d{1,5}$/;
const POSITION_RE = /^-?\d{1,6},-?\d{1,6} \d{1,6}x\d{1,6}$/;

const messageSchema = z
  .string()
  .trim()
  .min(1, 'Vui lòng nhập nội dung')
  .max(MESSAGE_MAX, `Tối đa ${MESSAGE_MAX} ký tự`);

export const feedbackDraftSchema = z.object({
  kind: z.enum(FeedbackKind),
  message: messageSchema
});

// Unknown keys are dropped, so nothing beyond these fields can reach an issue
export const feedbackPayloadSchema = feedbackDraftSchema.extend({
  pagePath: z.string().startsWith('/').max(PAGE_PATH_MAX),
  viewport: z.string().regex(VIEWPORT_RE),
  element: z
    .object({
      type: z.enum(PickedElementType),
      selector: z.string().min(1).max(SELECTOR_MAX),
      position: z.string().regex(POSITION_RE)
    })
    .optional()
});
