'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { ZCard, ZCardBody } from '@/components/zentrix/primitives';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { PanelError } from '@/features/tenants/components/detail/panel-error';
import { apiErrorMessage } from '@/lib/api-error';
import { useFeatureFlags } from '../api/queries';
import { FlagSheet } from './flag-sheet';
import { FlagsTable } from './flags-table';

// Runtime switches the backend really checks, globally and per tenant
export function FlagsView() {
  const { data: flags = [], isLoading, isError, error, isFetching, refetch } = useFeatureFlags();
  const { isSuperAdmin } = useCurrentAdmin();
  const [openKey, setOpenKey] = React.useState<string | null>(null);
  const open = flags.find((f) => f.key === openKey) ?? null;

  return (
    <PageContainer
      isLoading={isLoading}
      pageEyebrow='Hệ thống · bật tắt cho mọi sàn hoặc tắt riêng từng sàn'
      pageTitle='Cờ tính năng'
    >
      <ZCard aria-label='Danh sách cờ tính năng'>
        {isError ? (
          <ZCardBody>
            <PanelError
              title='Không tải được cờ tính năng'
              detail={apiErrorMessage(error, 'Có lỗi khi tải dữ liệu')}
              onRetry={() => void refetch()}
              retrying={isFetching}
            />
          </ZCardBody>
        ) : (
          <div className='py-2'>
            <FlagsTable flags={flags} onOpen={setOpenKey} />
          </div>
        )}
      </ZCard>
      <FlagSheet flag={open} canEdit={isSuperAdmin} onClose={() => setOpenKey(null)} />
    </PageContainer>
  );
}
