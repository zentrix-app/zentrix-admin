import type { AdminRole } from '@/features/team/api/types';
import { FeedbackKind, type FeedbackPayload } from '../api/types';

const TITLE_MAX = 80;
const USER_AGENT_MAX = 300;
const UNKNOWN = 'unknown';
const SOURCE_LABEL = 'admin';
const ZERO_WIDTH_SPACE = '\u200b';

const KIND_META: Record<FeedbackKind, { title: string; label: string }> = {
  [FeedbackKind.BUG]: { title: 'Bug', label: 'bug' },
  [FeedbackKind.IDEA]: { title: 'Idea', label: 'enhancement' }
};

export interface IssueContent {
  title: string;
  body: string;
  labels: string[];
}

export interface FeedbackSender {
  adminId: string;
  role: AdminRole;
  // Tells staging from production
  host: string | null;
  userAgent: string | null;
}

// Stops typed text from pinging people, linking other issues or injecting HTML
const neutralizeMarkdown = (text: string): string =>
  text.replace(/</g, '&lt;').replace(/[@#]/g, `$&${ZERO_WIDTH_SPACE}`);

const inlineCode = (value: string | undefined | null): string =>
  `\`${(value || UNKNOWN).replace(/[`\r\n]/g, ' ')}\``;

function buildTitle({ kind, message }: FeedbackPayload): string {
  const line = Array.from(message.split('\n', 1)[0].trim());
  const summary = line.length > TITLE_MAX ? `${line.slice(0, TITLE_MAX).join('')}…` : line.join('');
  return `[${KIND_META[kind].title}] ${summary}`;
}

export function buildIssueContent(payload: FeedbackPayload, sender: FeedbackSender): IssueContent {
  const { element } = payload;
  const rows: [string, string | null][] = [
    ['Page', payload.pagePath],
    ...(element
      ? ([
          ['Element', element.type],
          ['Selector', element.selector],
          ['Position', element.position]
        ] satisfies [string, string][])
      : []),
    ['Viewport', payload.viewport],
    ['Site', sender.host],
    ['Admin ID', sender.adminId],
    ['Role', sender.role],
    ['Browser', sender.userAgent?.slice(0, USER_AGENT_MAX) ?? null],
    ['Commit', process.env.APP_COMMIT_SHA ?? null]
  ];
  const details = rows.map(([label, value]) => `- **${label}:** ${inlineCode(value)}`).join('\n');
  return {
    title: buildTitle(payload),
    body: [neutralizeMarkdown(payload.message), '---', details].join('\n\n'),
    labels: [SOURCE_LABEL, KIND_META[payload.kind].label]
  };
}
