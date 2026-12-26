'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZNote, ZSegmented } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { useEmailSettings } from '../api/queries';
import { EMAIL_TABS, EmailTab } from '../constants';
import { EmailLogs } from './email-logs';
import { EmailSettings } from './email-settings';
import { TemplatesPanel } from './templates-panel';

const OTHER_PANELS: Partial<Record<EmailTab, React.ComponentType>> = {
  [EmailTab.LOGS]: EmailLogs,
  [EmailTab.SETTINGS]: EmailSettings
};

function Warning({ children }: { children: React.ReactNode }) {
  return (
    <ZNote role='status' className='items-center'>
      <Icons.alertCircle className='text-z-warn size-4 shrink-0' aria-hidden='true' />
      <span>{children}</span>
    </ZNote>
  );
}

// Text, sender and history of every email Zentrix sends
export function EmailsView() {
  const [tab, setTab] = React.useState(EmailTab.TEMPLATES);
  const { data: settings } = useEmailSettings();
  const Panel = OTHER_PANELS[tab];
  return (
    <PageContainer
      pageEyebrow='Hệ thống · nội dung, người gửi và lịch sử email'
      pageTitle='Email'
      pageHeaderAction={
        <ZSegmented
          value={tab}
          onValueChange={setTab}
          options={EMAIL_TABS}
          ariaLabel='Phần quản lý email'
        />
      }
    >
      {settings && !settings.delivers && (
        <Warning>
          Máy chủ chưa cài dịch vụ gửi email. Lịch sử vẫn ghi “Đã gửi” nhưng không có thư nào đến
          người nhận.
        </Warning>
      )}
      {settings && !settings.brokerLinked && (
        <Warning>
          Trang đăng nhập chưa nối với trang này. Email mã đăng nhập vẫn dùng nội dung có sẵn và
          không hiện trong lịch sử.
        </Warning>
      )}
      {/* Stays mounted so unsaved text survives a look at the other tabs */}
      <div className={cn(tab !== EmailTab.TEMPLATES && 'hidden')}>
        <TemplatesPanel />
      </div>
      {Panel && <Panel />}
    </PageContainer>
  );
}
