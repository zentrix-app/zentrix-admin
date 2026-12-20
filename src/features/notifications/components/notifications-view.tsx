'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { ZGrid, ZSegmented, zSpan } from '@/components/zentrix/primitives';
import { useTenants } from '@/features/tenants/api/queries';
import { ALL_TENANTS, useTenantScope } from '@/features/tenants/tenant-scope';
import { useNotificationTemplates } from '../api/queries';
import { NotificationTemplateKey, TemplateLocale } from '../api/types';
import { LOCALE_OPTIONS } from '../constants';
import { TemplateList } from './template-list';
import { TemplateWorkspace } from './template-workspace';

// Template list, editor and live email preview (canvas "Mẫu thông báo")
export function NotificationsView() {
  const { data: templates = [], isLoading } = useNotificationTemplates();
  const { data: tenants = [] } = useTenants();
  const { scope } = useTenantScope();
  const [locale, setLocale] = React.useState(TemplateLocale.VI);
  const [selectedKey, setSelectedKey] = React.useState(NotificationTemplateKey.WALLET_OTP);

  // Previews brand with the scoped tenant, or the first tenant under "all"
  const tenant = tenants.find((t) => scope !== ALL_TENANTS && t.code === scope) ?? tenants[0];
  const template = templates.find((t) => t.key === selectedKey) ?? templates[0];

  return (
    <PageContainer
      isLoading={isLoading}
      pageEyebrow={`${tenant?.name ?? 'Zentrix'} · email gửi cho người dùng`}
      pageTitle='Mẫu thông báo'
      pageHeaderAction={
        <ZSegmented
          ariaLabel='Ngôn ngữ mẫu'
          value={locale}
          onValueChange={setLocale}
          options={LOCALE_OPTIONS}
        />
      }
    >
      <ZGrid className='max-[760px]:gap-3.5'>
        <TemplateList
          className={zSpan(3)}
          templates={templates}
          selected={template?.key ?? selectedKey}
          onSelect={setSelectedKey}
        />
        {template && (
          <TemplateWorkspace
            key={`${template.key}-${locale}`}
            template={template}
            locale={locale}
            tenant={tenant}
          />
        )}
      </ZGrid>
    </PageContainer>
  );
}
