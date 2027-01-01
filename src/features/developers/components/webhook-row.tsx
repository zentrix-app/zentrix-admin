import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ZHealth, ZPill, ZTd, zText } from '@/components/zentrix/primitives';
import { formatReportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { WebhookStatus, type WebhookEndpointDto } from '../api/types';
import { WEBHOOK_STATUS_META } from '../constants';
import { formatRate, rateLevel } from '../utils';

export enum WebhookAction {
  EDIT = 'EDIT',
  TEST = 'TEST',
  ROTATE = 'ROTATE',
  DELETE = 'DELETE'
}

const ACTION_META: Record<WebhookAction, { label: string; icon: keyof typeof Icons }> = {
  [WebhookAction.EDIT]: { label: 'Sửa', icon: 'edit' },
  [WebhookAction.TEST]: { label: 'Gửi thử', icon: 'send' },
  [WebhookAction.ROTATE]: { label: 'Đổi khoá ký…', icon: 'lock' },
  [WebhookAction.DELETE]: { label: 'Xoá…', icon: 'trash' }
};

interface WebhookRowProps {
  endpoint: WebhookEndpointDto;
  testing: boolean;
  onAction: (action: WebhookAction, endpoint: WebhookEndpointDto) => void;
}

export function WebhookRow({ endpoint, testing, onAction }: WebhookRowProps) {
  const status = WEBHOOK_STATUS_META[endpoint.status];
  // The backend refuses to test an endpoint that is switched off
  const actions = Object.values(WebhookAction).filter(
    (a) => a !== WebhookAction.TEST || endpoint.status !== WebhookStatus.DISABLED
  );
  return (
    <tr>
      <ZTd className={cn(zText.mono, 'max-w-[300px] truncate')} title={endpoint.url}>
        {endpoint.url}
      </ZTd>
      <ZTd className='min-w-[240px] whitespace-normal'>
        <span className='flex flex-wrap gap-1'>
          {endpoint.events.map((event) => (
            <ZPill key={event} className='font-mono text-[11.5px]'>
              {event}
            </ZPill>
          ))}
        </span>
      </ZTd>
      <ZTd>
        <ZPill tone={status.tone} dot>
          {status.label}
        </ZPill>
      </ZTd>
      <ZTd align='right'>
        <ZHealth level={rateLevel(endpoint.successRate24h)}>
          {endpoint.successRate24h === undefined ? 'Chưa gửi' : formatRate(endpoint.successRate24h)}
        </ZHealth>
      </ZTd>
      <ZTd className='text-[13px]'>{formatReportDay(endpoint.secretRotatedAt)}</ZTd>
      <ZTd align='right'>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type='button'
              disabled={testing}
              aria-label={`Thao tác cho ${endpoint.url}`}
              className='text-z-muted hover:bg-z-hover hover:text-z-fg inline-flex size-8 cursor-pointer items-center justify-center rounded-[10px] pointer-coarse:size-11'
            >
              {testing ? (
                <Icons.spinner className='size-4 animate-spin' />
              ) : (
                <Icons.moreHorizontal className='size-4' />
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='min-w-44'>
            {actions.map((action) => {
              const Icon = Icons[ACTION_META[action].icon];
              return (
                <DropdownMenuItem key={action} onSelect={() => onAction(action, endpoint)}>
                  <Icon className='size-4' /> {ACTION_META[action].label}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </ZTd>
    </tr>
  );
}
